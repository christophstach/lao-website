import 'server-only';
import { Data, Effect, Schema } from 'effect';

import {
  InquiryRequestSchema,
  type InquiryFailureCode,
  type InquiryReceipt,
  type InquiryResult,
} from '../domain/schemas';
import { buildInquiryMail } from './inquiry-mail';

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

const newReferenceId = () =>
  `LAO-${crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase()}`;

/**
 * The mail bindings — only present inside the Workers runtime (deploy or `alchemy dev`;
 * under `alchemy dev` mail is written to `.alchemy/local/email` instead of being sent).
 */
const bindings = Effect.tryPromise({
  try: async () => {
    const [{ env }, { EmailMessage }] = await Promise.all([
      import('cloudflare:workers'),
      import('cloudflare:email'),
    ]);
    return { env, EmailMessage };
  },
  catch: (cause) => fail('unavailable', cause),
}).pipe(
  Effect.flatMap(({ env, EmailMessage }) => {
    const {
      INQUIRY_EMAIL: mailer,
      INQUIRY_RATE_LIMIT: rateLimit,
      INQUIRY_FROM: from,
      INQUIRY_TO: to,
    } = env;
    return mailer === undefined || rateLimit === undefined || from === undefined || to === undefined
      ? Effect.fail(fail('unavailable'))
      : Effect.succeed({ mailer, rateLimit, from, to, EmailMessage });
  }),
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

/**
 * Validates an inquiry and emails it to the configured inbox (`INQUIRY_TO`). Cross-site calls
 * are already rejected by the server-function endpoint's same-origin protection (@solidjs/web).
 */
export const handleInquiry = (
  raw: unknown,
  context: InquiryContext,
): Effect.Effect<InquiryResult> =>
  Effect.gen(function* () {
    const inquiry = yield* decodeInquiry(raw);

    // Honeypot filled in → almost certainly a bot. Pretend success, send nothing.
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

    const { mailer, rateLimit, from, to, EmailMessage } = yield* bindings;

    const { success } = yield* Effect.tryPromise({
      try: () => rateLimit.limit({ key: context.ip }),
      catch: (cause) => fail('unavailable', cause),
    });
    if (!success) return yield* fail('rate_limited');

    const receipt: InquiryReceipt = {
      referenceId: newReferenceId(),
      receivedAt: new Date().toISOString(),
      category: inquiry.category,
    };
    const mail = buildInquiryMail({ from, to, inquiry, receipt, locale: context.locale });
    yield* Effect.tryPromise({
      try: () => mailer.send(new EmailMessage(mail.from, mail.to, mail.raw)),
      catch: (cause) => fail('unavailable', cause),
    });
    const result: InquiryResult = { ok: true, receipt };
    return result;
  }).pipe(
    Effect.catchTag('InquiryFailure', (failure) =>
      Effect.sync((): InquiryResult => {
        if (failure.code === 'unavailable')
          console.error('Inquiry email unavailable', failure.cause);
        return { ok: false, error: failure.code };
      }),
    ),
  );
