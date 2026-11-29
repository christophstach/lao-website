import { Context, Effect, Layer, Schema } from 'effect';

import { InquiryValidationError } from '../domain/errors';
import { InquiryInputSchema, type InquiryInput, type InquiryReceipt } from '../domain/schemas';

export interface InquiryServiceApi {
  readonly submit: (
    raw: unknown,
  ) => Effect.Effect<InquiryReceipt, InquiryValidationError>;
}

export class InquiryService extends Context.Tag('lao/InquiryService')<
  InquiryService,
  InquiryServiceApi
>() {}

export const InquiryLive = Layer.succeed(InquiryService, {
  submit: (raw) =>
    Effect.gen(function* () {
      const parsed: InquiryInput = yield* Schema.decodeUnknown(InquiryInputSchema)(raw).pipe(
        Effect.mapError(
          () =>
            new InquiryValidationError({
              field: 'form',
              reason: 'Please provide your name, a valid email address, and a message of at least 10 characters.',
            }),
        ),
      );

      const referenceId = `LAO-${Date.now().toString(36).toUpperCase()}`;
      return {
        referenceId,
        receivedAt: new Date().toISOString(),
        category: parsed.category,
      } satisfies InquiryReceipt;
    }),
});
