import 'server-only';
import { DateTime, Effect, Schema } from 'effect';

import { InquiryFailure } from '../domain/errors';
import {
  InquiryRequestSchema,
  InquiryResultSchema,
  type InquiryReceipt,
  type InquiryRequest,
  type InquiryResult,
  type InquiryResultEncoded,
} from '../domain/schemas';
import { InquiryMailer, InquiryRateLimiter } from './inquiry-services';

const MAX_INPUT_CHARS = 16 * 1024;

/** Request details read from the request event before any await. */
export interface InquiryContext {
  readonly ip: string;
  readonly locale: string | null;
}

const newReceipt = (inquiry: InquiryRequest) =>
  Effect.gen(function* () {
    const id = yield* Effect.sync(() => crypto.randomUUID().replaceAll('-', ''));
    const receipt: InquiryReceipt = {
      referenceId: `LAO-${id.slice(0, 10).toUpperCase()}`,
      receivedAt: yield* DateTime.now,
      category: inquiry.category,
    };
    return receipt;
  });

/** Cap the size, then decode (and trim) with the same schema the browser uses. */
const decodeInquiry = (raw: unknown) =>
  JSON.stringify(raw ?? null).length > MAX_INPUT_CHARS
    ? Effect.fail(new InquiryFailure({ code: 'invalid' }))
    : Schema.decodeUnknownEffect(InquiryRequestSchema)(raw).pipe(
        Effect.mapError((cause) => new InquiryFailure({ code: 'invalid', cause })),
      );

const processInquiry = Effect.fn('processInquiry')(function* (
  raw: unknown,
  context: InquiryContext,
) {
  const inquiry = yield* decodeInquiry(raw);

  // Honeypot filled in → almost certainly a bot. Pretend success, send nothing.
  if (inquiry.website !== undefined && inquiry.website !== '') {
    yield* Effect.logInfo('Inquiry honeypot filled; not sent');
    const decoy: InquiryResult = { ok: true, receipt: yield* newReceipt(inquiry) };
    return decoy;
  }

  const allowed = yield* InquiryRateLimiter.use((limiter) => limiter.allow(context.ip));
  if (!allowed) return yield* new InquiryFailure({ code: 'rate_limited' });

  const receipt = yield* newReceipt(inquiry);
  yield* InquiryMailer.use((mailer) => mailer.send({ inquiry, receipt, locale: context.locale }));
  const result: InquiryResult = { ok: true, receipt };
  return result;
});

/**
 * Validates an inquiry and emails it to the configured inbox (`INQUIRY_TO`). Cross-site calls
 * are already rejected by the server-function endpoint's same-origin protection (@solidjs/web).
 * Returns the wire form of `InquiryResultSchema`; every failure becomes `{ ok: false }`.
 */
export const handleInquiry = (
  raw: unknown,
  context: InquiryContext,
): Effect.Effect<InquiryResultEncoded, never, InquiryMailer | InquiryRateLimiter> =>
  processInquiry(raw, context).pipe(
    Effect.catchTag('InquiryFailure', (failure) =>
      Effect.as(
        failure.code === 'unavailable'
          ? Effect.logError('Inquiry email unavailable', failure.cause)
          : Effect.void,
        { ok: false, error: failure.code } satisfies InquiryResult,
      ),
    ),
    Effect.flatMap(Schema.encodeEffect(InquiryResultSchema)),
    // Encoding our own, already typed value cannot fail; if it ever did, that is a bug.
    Effect.orDie,
  );
