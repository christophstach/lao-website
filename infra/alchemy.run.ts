/**
 * Cloudflare infrastructure for the La O website, as an Alchemy stack.
 *
 * Everything here stays on Cloudflare's free tier:
 * - Worker with static assets (free plan: 100k Worker requests/day; static
 *   asset requests are free and don't count against it). The Worker renders
 *   pages (SSR) and runs the contact-form server function; JS, CSS and images
 *   are served straight from assets.
 * - Contact-form inquiries are emailed, not stored: a `send_email` binding
 *   (Email Routing, free) delivers each one to a configurable, verified
 *   destination address. A Rate Limiting binding (free) throttles senders.
 * - Workers Logs (included in the free plan). Logpush, which is paid, stays off.
 * - The public URL is the free `*.workers.dev` subdomain.
 *
 * - Deployment state lives in your Cloudflare account (`Cloudflare.state()`):
 *   a small `alchemy-state-store` Worker with a SQLite Durable Object, plus two
 *   Secrets Store secrets. All available on the free plan. `alchemy dev` keeps
 *   its throwaway local state in `.alchemy/` instead, so it needs no login.
 *
 *   npm run plan     # show what would change
 *   npm run deploy   # create / update everything
 *   npm run destroy  # tear it all down
 */
import { fileURLToPath } from 'node:url';

import * as Cloudflare from '@alchemy.run/cloudflare';
import * as Alchemy from 'alchemy';
import { localState } from 'alchemy/State';
import * as Config from 'effect/Config';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Schema from 'effect/Schema';

/** Name of the production stage; every other stage gets its own suffixed resources. */
const PRODUCTION_STAGE = 'production';

/**
 * `''` for production, `-<stage>` otherwise. Cloudflare names here become DNS labels or
 * resource names, so the stage is reduced to lowercase letters, digits and dashes.
 */
const stageSuffix = (stage: string) => {
  if (stage === PRODUCTION_STAGE) return '';
  const clean = stage
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/gu, '-')
    .replaceAll(/^-+|-+$/gu, '');
  return `-${clean || 'stage'}`.slice(0, 40).replace(/-+$/u, '');
};

/** Worker name: `lao` in production (https://lao.<subdomain>.workers.dev), `lao-<stage>` otherwise. */
export const workerName = (stage: string) => `lao${stageSuffix(stage)}`;

/**
 * Where inquiries go, read from the environment (or `.env`) when the stack is planned/deployed:
 *
 * - `INQUIRY_TO_EMAIL`   destination inbox. Registered as an Email Routing destination address;
 *                        Cloudflare emails it a verification link that must be clicked once.
 * - `INQUIRY_FROM_EMAIL` sender, an address on a domain of this account with Email Routing
 *                        enabled (e.g. `web@example.com`). It needs no mailbox.
 *
 * Optional: while either is unset (or empty), the site deploys without the email bindings and
 * the contact form answers "unavailable". `alchemy dev` falls back to example addresses: there,
 * mail is written as `.eml` files to `.alchemy/local/email` instead of being delivered.
 */
const inquiryMailConfig = Effect.gen(function* () {
  const dev = yield* Alchemy.ALCHEMY_DEV;
  const address = (name: string, devDefault: string) =>
    Config.String(name).pipe(
      Config.withDefault(''),
      Config.map((value) => value.trim() || (dev ? devDefault : '')),
    );
  const to = yield* address('INQUIRY_TO_EMAIL', 'inbox@example.com');
  const from = yield* address('INQUIRY_FROM_EMAIL', 'web@example.com');
  return to === '' || from === '' ? undefined : { dev, to, from };
}).pipe(Effect.orDie);

const webRootDir = fileURLToPath(new URL('../apps/web', import.meta.url));

export const Website = Cloudflare.Website.Vite(
  'Website',
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage;
    const mail = yield* inquiryMailConfig;
    // Verified destination for the `send_email` binding (account-wide, adopted if it exists).
    if (mail !== undefined && !mail.dev) {
      yield* Cloudflare.Email.Address('InquiryRecipient', { email: mail.to });
    }
    return {
      name: workerName(stage),
      rootDir: webRootDir,
      // No `main`: the Worker entry is Solid's SSR handler (the `ssr` environment's
      // `index`), which renders pages and serves "use server" functions at /_server.
      // Static files (JS, CSS, images) are served from assets without running the Worker.
      env:
        mail === undefined
          ? {
              APP_STAGE: stage,
            }
          : {
              APP_STAGE: stage,
              // Email Routing can only send to verified destinations; pinned to the one inbox.
              INQUIRY_EMAIL: Cloudflare.Email.SendEmail('INQUIRY_EMAIL', {
                destinationAddress: mail.to,
                allowedSenderAddresses: [mail.from],
              }),
              INQUIRY_FROM: mail.from,
              INQUIRY_TO: mail.to,
              // Per-IP throttle (counted per Cloudflare location; periods: 10 or 60 s only).
              INQUIRY_RATE_LIMIT: Cloudflare.Workers.RateLimit('INQUIRY_RATE_LIMIT', {
                namespaceId: 1001,
                simple: { limit: 3, period: 60 },
              }),
            },
      logpush: false,
    };
  }),
);

/** Require an explicit target for remote operations. Local development needs no credentials. */
const state = Layer.unwrap(
  Effect.gen(function* () {
    if (yield* Alchemy.ALCHEMY_DEV) return localState();
    const accountId = yield* Config.schema(
      Schema.String.check(Schema.isPattern(/^[a-f0-9]{32}$/u)),
      'CLOUDFLARE_ACCOUNT_ID',
    );
    return Cloudflare.state({ accountId });
  }),
).pipe(Layer.orDie);

export type WebsiteEnv = Cloudflare.InferEnv<typeof Website>;

export default Alchemy.Stack(
  'lao-website',
  {
    providers: Cloudflare.providers(),
    state,
  },
  Effect.gen(function* () {
    const site = yield* Website;
    return { url: site.url };
  }),
);
