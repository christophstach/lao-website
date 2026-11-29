import 'server-only';
import { Context, Effect, Layer } from 'effect';

import { InquiryFailure } from '../domain/errors';
import type { InquiryReceipt, InquiryRequest } from '../domain/schemas';
import { buildInquiryMail } from './inquiry-mail';

/** What the notification email is made from; the addresses come from the mailer. */
export interface InquiryDraft {
  readonly inquiry: InquiryRequest;
  readonly receipt: InquiryReceipt;
  /** The sender's `Accept-Language`, shown in the mail. */
  readonly locale: string | null;
}

/** Delivers an inquiry to the configured inbox. */
export class InquiryMailer extends Context.Service<
  InquiryMailer,
  { readonly send: (draft: InquiryDraft) => Effect.Effect<void, InquiryFailure> }
>()('lao/InquiryMailer') {}

/** Per-key request budget; `false` once the key is over its limit. */
export class InquiryRateLimiter extends Context.Service<
  InquiryRateLimiter,
  { readonly allow: (key: string) => Effect.Effect<boolean, InquiryFailure> }
>()('lao/InquiryRateLimiter') {}

const unavailable = (cause?: unknown) => new InquiryFailure({ code: 'unavailable', cause });

/**
 * The Worker's bindings — only present inside the Workers runtime (deploy or `alchemy dev`;
 * under `alchemy dev` mail is written to `.alchemy/local/email` instead of being sent).
 * Elsewhere, or with the email bindings not deployed, `undefined`.
 */
const cloudflareBindings = Effect.tryPromise({
  try: async () => {
    const [{ env }, { EmailMessage }] = await Promise.all([
      import('cloudflare:workers'),
      import('cloudflare:email'),
    ]);
    const { INQUIRY_EMAIL: mailer, INQUIRY_RATE_LIMIT: rateLimit, INQUIRY_FROM: from } = env;
    const to = env.INQUIRY_TO;
    return mailer === undefined || rateLimit === undefined || from === undefined || to === undefined
      ? undefined
      : { mailer, rateLimit, from, to, EmailMessage };
  },
  catch: unavailable,
}).pipe(
  Effect.tapError((error) => Effect.logWarning('Inquiry bindings unavailable', error.cause)),
  Effect.orElseSucceed(() => undefined),
);

/**
 * Both services from the Cloudflare bindings, resolved once per Worker isolate (the runtime
 * memoizes the layer). Without bindings every call fails with `unavailable`.
 */
export const InquiryServicesLive = Layer.unwrap(
  Effect.map(cloudflareBindings, (bindings) =>
    Layer.mergeAll(
      Layer.succeed(InquiryMailer, {
        send: (draft) => {
          if (bindings === undefined) return Effect.fail(unavailable());
          const { mailer, from, to, EmailMessage } = bindings;
          const mail = buildInquiryMail({ from, to, ...draft });
          return Effect.tryPromise({
            try: () => mailer.send(new EmailMessage(mail.from, mail.to, mail.raw)),
            catch: unavailable,
          }).pipe(Effect.asVoid);
        },
      }),
      Layer.succeed(InquiryRateLimiter, {
        allow: (key) =>
          bindings === undefined
            ? Effect.fail(unavailable())
            : Effect.tryPromise({
                try: () => bindings.rateLimit.limit({ key }),
                catch: unavailable,
              }).pipe(Effect.map(({ success }) => success)),
      }),
    ),
  ),
);
