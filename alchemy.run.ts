/**
 * Cloudflare infrastructure for the La O website, as an Alchemy stack.
 *
 * Everything here stays on Cloudflare's free tier:
 * - Worker with static assets (free plan: 100k Worker requests/day; static
 *   asset requests are free and don't count against it). Only `/api/*` runs
 *   the Worker — pages, JS, CSS and images are served straight from assets.
 * - D1 database for contact-form inquiries (free plan: 5 GB storage,
 *   5M rows read / 100k rows written per day).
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
import * as Cloudflare from '@alchemy.run/cloudflare';
import * as Alchemy from 'alchemy';
import { localState } from 'alchemy/State';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';

export const Inquiries = Cloudflare.D1.Database('Inquiries', {
  migrations: './migrations',
});

/** Name of the production stage; every other stage gets its own suffixed Worker. */
const PRODUCTION_STAGE = 'prod';

/**
 * Worker name per stage: `lao` in production (https://lao.<subdomain>.workers.dev),
 * `lao-<stage>` otherwise, so stages never collide. Worker names become DNS labels on
 * workers.dev: lowercase letters, digits and dashes, at most 63 characters.
 */
export const workerName = (stage: string) => {
  if (stage === PRODUCTION_STAGE) return 'lao';
  const suffix = stage
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');
  return `lao-${suffix || 'stage'}`.slice(0, 63).replace(/-+$/, '');
};

export const Website = Cloudflare.Website.Vite(
  'Website',
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage;
    return {
      name: workerName(stage),
      main: './worker/index.ts',
      assets: {
        notFoundHandling: 'single-page-application' as const,
        runWorkerFirst: ['/api/*'],
      },
      env: { DB: Inquiries },
      logpush: false,
    };
  }),
);

/** The Cloudflare account this site deploys to; pinned so a deploy can never land elsewhere. */
const ACCOUNT_ID = '5f9fe665ad1da184809eb9942daa7078';

/** Remote state for deploys; local state for `alchemy dev` (which sets ALCHEMY_DEV). */
const state = Layer.unwrap(
  Effect.map(Alchemy.ALCHEMY_DEV, (dev) =>
    dev ? localState() : Cloudflare.state({ accountId: ACCOUNT_ID }),
  ),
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
