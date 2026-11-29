/**
 * Cloudflare Worker for the La O website.
 *
 * Static files (HTML, JS, CSS, images) never reach this code: Cloudflare
 * serves them from the asset layer. Only `/api/*` runs here (see
 * `runWorkerFirst` in alchemy.run.ts), which keeps usage well within the
 * Workers free plan.
 *
 *   POST /api/inquiry  → validate, rate-limit, store in D1, return a receipt
 */
import { Data, Effect, Schema } from 'effect';

import {
  InquiryRequestSchema,
  type InquiryReceipt,
  type InquiryRequest,
} from '../src/domain/schemas';

export interface Env {
  readonly DB: D1Database;
  readonly ASSETS: Fetcher;
}

/** Max inquiries accepted from one IP per window. */
const RATE_LIMIT = 5;
const RATE_WINDOW_MINUTES = 60;
const MAX_BODY_BYTES = 16 * 1024;

class HttpError extends Data.TaggedError('HttpError')<{
  readonly status: number;
  readonly code: string;
}> {}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });

const sha256 = (value: string) =>
  Effect.promise(async () => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  });

const newReferenceId = () =>
  `LAO-${crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase()}`;

/** Only accept form posts made from this site (blocks drive-by cross-site posts). */
const checkOrigin = (request: Request) => {
  const origin = request.headers.get('origin');
  return origin === null || origin === new URL(request.url).origin
    ? Effect.void
    : Effect.fail(new HttpError({ status: 403, code: 'forbidden_origin' }));
};

const readBody = (request: Request) =>
  Effect.gen(function* () {
    if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
      return yield* new HttpError({ status: 415, code: 'unsupported_media_type' });
    }
    const declared = Number(request.headers.get('content-length') ?? '0');
    if (declared > MAX_BODY_BYTES) {
      return yield* new HttpError({ status: 413, code: 'payload_too_large' });
    }
    const text = yield* Effect.tryPromise({
      try: () => request.text(),
      catch: () => new HttpError({ status: 400, code: 'unreadable_body' }),
    });
    if (text.length > MAX_BODY_BYTES) {
      return yield* new HttpError({ status: 413, code: 'payload_too_large' });
    }
    return yield* Effect.try({
      try: () => JSON.parse(text) as unknown,
      catch: () => new HttpError({ status: 400, code: 'invalid_json' }),
    });
  });

/** Trim string fields, then validate with the same schema the browser uses. */
const decodeInquiry = (raw: unknown) => {
  const trimmed =
    typeof raw === 'object' && raw !== null
      ? Object.fromEntries(
          Object.entries(raw).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]),
        )
      : raw;
  return Schema.decodeUnknownEffect(InquiryRequestSchema)(trimmed).pipe(
    Effect.mapError(() => new HttpError({ status: 422, code: 'invalid_inquiry' })),
  );
};

const storeInquiry = (env: Env, inquiry: InquiryRequest, ipHash: string, locale: string | null) =>
  Effect.gen(function* () {
    const windowStart = new Date(Date.now() - RATE_WINDOW_MINUTES * 60_000).toISOString();
    const recent = yield* Effect.tryPromise({
      try: () =>
        env.DB.prepare(
          'SELECT COUNT(*) AS n FROM inquiries WHERE ip_hash = ?1 AND received_at > ?2',
        )
          .bind(ipHash, windowStart)
          .first<{ n: number }>(),
      catch: () => new HttpError({ status: 500, code: 'storage_unavailable' }),
    });
    if ((recent?.n ?? 0) >= RATE_LIMIT) {
      return yield* new HttpError({ status: 429, code: 'rate_limited' });
    }

    const receipt: InquiryReceipt = {
      referenceId: newReferenceId(),
      receivedAt: new Date().toISOString(),
      category: inquiry.category,
    };
    yield* Effect.tryPromise({
      try: () =>
        env.DB.prepare(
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
      catch: () => new HttpError({ status: 500, code: 'storage_unavailable' }),
    });
    return receipt;
  });

const handleInquiry = (request: Request, env: Env) =>
  Effect.gen(function* () {
    yield* checkOrigin(request);
    const inquiry = yield* decodeInquiry(yield* readBody(request));

    // Honeypot filled in → almost certainly a bot. Pretend success, store nothing.
    if (inquiry.website !== undefined && inquiry.website !== '') {
      return json(
        {
          referenceId: newReferenceId(),
          receivedAt: new Date().toISOString(),
          category: inquiry.category,
        },
        201,
      );
    }

    const ipHash = yield* sha256(request.headers.get('cf-connecting-ip') ?? 'unknown');
    const locale = request.headers.get('accept-language')?.slice(0, 35) ?? null;
    const receipt = yield* storeInquiry(env, inquiry, ipHash, locale);
    return json(receipt, 201);
  });

const route = (request: Request, env: Env): Effect.Effect<Response> => {
  const { pathname } = new URL(request.url);

  const program =
    pathname === '/api/inquiry'
      ? request.method === 'POST'
        ? handleInquiry(request, env)
        : Effect.fail(new HttpError({ status: 405, code: 'method_not_allowed' }))
      : pathname.startsWith('/api/')
        ? Effect.fail(new HttpError({ status: 404, code: 'not_found' }))
        : Effect.promise(() => env.ASSETS.fetch(request));

  return program.pipe(
    Effect.catchTag('HttpError', (error) =>
      Effect.succeed(json({ error: error.code }, error.status)),
    ),
    Effect.catchCause((cause) =>
      Effect.sync(() => {
        console.error('Unhandled error', cause);
        return json({ error: 'internal_error' }, 500);
      }),
    ),
  );
};

export default {
  fetch: (request, env) => Effect.runPromise(route(request, env)),
} satisfies ExportedHandler<Env>;
