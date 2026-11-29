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
  InquiryReceiptSchema,
  inquiryFields,
  type InquiryField,
  type InquiryReceipt,
} from '../domain/schemas';

/** Same-origin API served by the Cloudflare Worker (see worker/index.ts). */
export const INQUIRY_ENDPOINT = '/api/inquiry';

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

const post = (body: unknown) =>
  Effect.tryPromise({
    try: (signal) =>
      fetch(INQUIRY_ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body),
        signal,
      }),
    catch: (cause) => new InquiryNetworkError({ cause }),
  }).pipe(
    Effect.flatMap((response) =>
      response.ok
        ? Effect.tryPromise({
            try: (): Promise<unknown> => response.json(),
            catch: () => new InquiryRejectedError({ status: response.status }),
          })
        : Effect.fail(new InquiryRejectedError({ status: response.status })),
    ),
    Effect.flatMap((json) =>
      Schema.decodeUnknownEffect(InquiryReceiptSchema)(json).pipe(
        Effect.mapError(() => new InquiryRejectedError({ status: 502 })),
      ),
    ),
  );

export const InquiryLive = Layer.succeed(InquiryService, {
  submit: (input) =>
    Effect.gen(function* () {
      const inquiry = yield* validate(input);
      return yield* post({ ...inquiry, website: input.website ?? '' }).pipe(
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
