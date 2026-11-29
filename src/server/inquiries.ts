import 'server-only';
import type { D1Database } from 'cloudflare:workers';
import { Data, Effect, Schema } from 'effect';

import {
  InquiryRequestSchema,
  type InquiryFailureCode,
  type InquiryReceipt,
  type InquiryRequest,
  type InquiryResult,
} from '../domain/schemas';

/** Max inquiries accepted from one sender per window. */
const RATE_LIMIT = 5;
const RATE_WINDOW_MINUTES = 60;
const MAX_INPUT_CHARS = 16 * 1024;

class InquiryFailure extends Data.TaggedError('InquiryFailure')<{
  readonly code: InquiryFailureCode;
  readonly cause?: unknown;
}> {}

const fail = (code: InquiryFailureCode, cause?: unknown) => new InquiryFailure({ code, cause });

/** Request details read from the request event before any await. */
export interface InquiryContext {
  readonly ip: string;
  readonly locale: string | null;
}

const CountRowSchema = Schema.Struct({ n: Schema.Finite });

const sha256 = (value: string) =>
  Effect.promise(async () => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  });

const newReferenceId = () =>
  `LAO-${crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase()}`;

/** The D1 binding — only present inside the Workers runtime (deploy or `alchemy dev`). */
const database = Effect.tryPromise({
  try: () => import('cloudflare:workers'),
  catch: (cause) => fail('unavailable', cause),
}).pipe(
  Effect.flatMap(({ env }) =>
    env.DB === undefined ? Effect.fail(fail('unavailable')) : Effect.succeed(env.DB),
  ),
);

/** Trim string fields, cap the size, then validate with the same schema the browser uses. */
const decodeInquiry = (raw: unknown) => {
  const trimmed =
    typeof raw === 'object' && raw !== null
      ? Object.fromEntries(
          Object.entries(raw).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]),
        )
      : raw;
  if (JSON.stringify(trimmed ?? null).length > MAX_INPUT_CHARS) {
    return Effect.fail(fail('invalid'));
  }
  return Schema.decodeUnknownEffect(InquiryRequestSchema)(trimmed).pipe(
    Effect.mapError((cause) => fail('invalid', cause)),
  );
};

const store = (db: D1Database, inquiry: InquiryRequest, ipHash: string, locale: string | null) =>
  Effect.gen(function* () {
    const windowStart = new Date(Date.now() - RATE_WINDOW_MINUTES * 60_000).toISOString();
    const row = yield* Effect.tryPromise({
      try: () =>
        db
          .prepare('SELECT COUNT(*) AS n FROM inquiries WHERE ip_hash = ?1 AND received_at > ?2')
          .bind(ipHash, windowStart)
          .first(),
      catch: (cause) => fail('unavailable', cause),
    });
    const recent = Schema.is(CountRowSchema)(row) ? row.n : 0;
    if (recent >= RATE_LIMIT) return yield* fail('rate_limited');

    const receipt: InquiryReceipt = {
      referenceId: newReferenceId(),
      receivedAt: new Date().toISOString(),
      category: inquiry.category,
    };
    yield* Effect.tryPromise({
      try: () =>
        db
          .prepare(
            `INSERT INTO inquiries (id, received_at, category, name, email, message, locale, ip_hash)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
          )
          .bind(
            receipt.referenceId,
            receipt.receivedAt,
            inquiry.category,
            inquiry.name,
            inquiry.email,
            inquiry.message,
            locale,
            ipHash,
          )
          .run(),
      catch: (cause) => fail('unavailable', cause),
    });
    return receipt;
  });

/**
 * Validates and stores an inquiry. Cross-site calls are already rejected by the
 * server-function endpoint's same-origin protection (@solidjs/web).
 */
export const handleInquiry = (
  raw: unknown,
  context: InquiryContext,
): Effect.Effect<InquiryResult> =>
  Effect.gen(function* () {
    const inquiry = yield* decodeInquiry(raw);

    // Honeypot filled in → almost certainly a bot. Pretend success, store nothing.
    if (inquiry.website !== undefined && inquiry.website !== '') {
      const decoy: InquiryResult = {
        ok: true,
        receipt: {
          referenceId: newReferenceId(),
          receivedAt: new Date().toISOString(),
          category: inquiry.category,
        },
      };
      return decoy;
    }

    const db = yield* database;
    const ipHash = yield* sha256(context.ip);
    const receipt = yield* store(db, inquiry, ipHash, context.locale);
    const result: InquiryResult = { ok: true, receipt };
    return result;
  }).pipe(
    Effect.catchTag('InquiryFailure', (failure) =>
      Effect.sync((): InquiryResult => {
        if (failure.code === 'unavailable')
          console.error('Inquiry storage unavailable', failure.cause);
        return { ok: false, error: failure.code };
      }),
    ),
  );
