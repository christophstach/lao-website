import { Context, Effect, Layer, Option, Schedule, Schema, SchemaIssue } from 'effect';

import { submitInquiry } from '../server/submit-inquiry';
import {
  InquiryNetworkError,
  InquiryRejectedError,
  InquiryTimeoutError,
  InquiryValidationError,
  type InquiryError,
} from '../shared/errors';
import {
  InquiryInputSchema,
  InquiryResultSchema,
  inquiryFields,
  type InquiryField,
  type InquiryReceipt,
} from '../shared/schemas';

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

export const isFieldValid = (field: InquiryField, value: string) =>
  Option.isSome(Schema.decodeOption(inquiryFields[field])(value));

const isInquiryField = (key: unknown): key is InquiryField =>
  key === 'name' || key === 'email' || key === 'message';

const formatIssues = SchemaIssue.makeFormatterStandardSchemaV1();

/** The form fields an issue points at, in form order, each once. */
const invalidFields = (issue: SchemaIssue.Issue): ReadonlyArray<InquiryField> => [
  ...new Set(
    formatIssues(issue)
      .issues.map(({ path }) => path?.[0])
      .filter((key) => isInquiryField(key)),
  ),
];

/** Decode (and trim) every field at once, so the form can flag all problems together. */
const validate = (input: InquiryFormInput) =>
  Schema.decodeUnknownEffect(InquiryInputSchema)(input, { errors: 'all' }).pipe(
    Effect.mapError((error) => new InquiryValidationError({ fields: invalidFields(error.issue) })),
  );

/** Calls the `submitInquiry` server function and checks its answer against the schema. */
const send = (body: unknown) =>
  Effect.tryPromise({
    // Typed as unknown on purpose: the wire answer is decoded, never trusted.
    try: (): Promise<unknown> => submitInquiry(body),
    catch: (cause) => new InquiryNetworkError({ cause }),
  }).pipe(
    Effect.flatMap((answer) =>
      Schema.decodeUnknownEffect(InquiryResultSchema)(answer).pipe(
        Effect.mapError(() => new InquiryRejectedError({ reason: 'malformed' })),
      ),
    ),
    Effect.flatMap((result) =>
      result.ok
        ? Effect.succeed(result.receipt)
        : Effect.fail(new InquiryRejectedError({ reason: result.error })),
    ),
  );

export const InquiryLive = Layer.succeed(InquiryService, {
  submit: Effect.fn('InquiryService.submit')(function* (input: InquiryFormInput) {
    const inquiry = yield* validate(input);
    // The server decodes it again with the same schema: the browser's check is a courtesy.
    return yield* send({ ...inquiry, website: input.website ?? '' }).pipe(
      // Retry only transient connection failures — never a server rejection.
      Effect.retry({
        schedule: Schedule.exponential('400 millis').pipe(Schedule.jittered),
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
