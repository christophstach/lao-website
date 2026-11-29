import { Context, Effect, Layer, Schedule, Schema } from 'effect';

import {
  InquiryNetworkError,
  InquiryRejectedError,
  InquiryTimeoutError,
  InquiryValidationError,
  type InquiryError,
} from '../domain/errors';
import {
  InquiryInputSchema,
  InquiryResultSchema,
  inquiryFields,
  type InquiryField,
  type InquiryReceipt,
} from '../domain/schemas';
import { submitInquiry } from '../server/submit-inquiry';

/** Raw form values: plain strings, validated and narrowed by the service. */
export interface InquiryFormInput {
  readonly name: string;
  readonly email: string;
  readonly category: string;
  readonly message: string;
  readonly website?: string;
}

export interface InquiryServiceApi {
  readonly submit: (input: InquiryFormInput) => Effect.Effect<InquiryReceipt, InquiryError>;
}

export class InquiryService extends Context.Service<InquiryService, InquiryServiceApi>()(
  'lao/InquiryService',
) {}

const textFields: ReadonlyArray<InquiryField> = ['name', 'email', 'message'];

export const isFieldValid = (field: InquiryField, value: string) =>
  Schema.is(inquiryFields[field])(value.trim());

/** Validate every field at once, so the form can flag all problems together. */
const validate = (input: InquiryFormInput) =>
  Effect.gen(function* () {
    const normalized = {
      name: input.name.trim(),
      email: input.email.trim(),
      category: input.category,
      message: input.message.trim(),
    };
    const invalid = textFields.filter(
      (field) => !Schema.is(inquiryFields[field])(normalized[field]),
    );
    if (invalid.length > 0) return yield* new InquiryValidationError({ fields: invalid });
    return yield* Schema.decodeUnknownEffect(InquiryInputSchema)(normalized).pipe(
      Effect.mapError(() => new InquiryValidationError({ fields: [] })),
    );
  });

/** HTTP-like status for each server-side failure, used to pick the message to show. */
const failureStatus = { invalid: 422, rate_limited: 429, unavailable: 503 } as const;

/** Calls the `submitInquiry` server function and checks its answer against the schema. */
const send = (body: unknown) =>
  Effect.tryPromise({
    // Typed as unknown on purpose: the wire answer is decoded, never trusted.
    try: (): Promise<unknown> => submitInquiry(body),
    catch: (cause) => new InquiryNetworkError({ cause }),
  }).pipe(
    Effect.flatMap((answer) =>
      Schema.decodeUnknownEffect(InquiryResultSchema)(answer).pipe(
        Effect.mapError(() => new InquiryRejectedError({ status: 502 })),
      ),
    ),
    Effect.flatMap((result) =>
      result.ok
        ? Effect.succeed(result.receipt)
        : Effect.fail(new InquiryRejectedError({ status: failureStatus[result.error] })),
    ),
  );

export const InquiryLive = Layer.succeed(InquiryService, {
  submit: (input) =>
    Effect.gen(function* () {
      const inquiry = yield* validate(input);
      return yield* send({ ...inquiry, website: input.website ?? '' }).pipe(
        // Retry only transient connection failures — never a server rejection.
        Effect.retry({
          schedule: Schedule.exponential('400 millis'),
          times: 2,
          while: (error) => error._tag === 'InquiryNetworkError',
        }),
        Effect.timeoutOrElse({
          duration: '15 seconds',
          orElse: () => Effect.fail(new InquiryTimeoutError()),
        }),
      );
    }),
});
