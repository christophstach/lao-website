/**
 * Cloudflare infrastructure for the La O website, as an Alchemy stack.
 *
 * Everything here stays on Cloudflare's free tier:
 * - Worker with static assets (free plan: 100k Worker requests/day; static
 *   asset requests are free and don't count against it). The Worker renders
 *   pages (SSR) and runs the contact-form server function; JS, CSS and images
 *   are served straight from assets.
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

/** Name of the production stage; every other stage gets its own suffixed resources. */
const PRODUCTION_STAGE = 'prod';

/**
 * `''` for production, `-<stage>` otherwise. Cloudflare names here become DNS labels or
 * resource names, so the stage is reduced to lowercase letters, digits and dashes.
 */
const stageSuffix = (stage: string) => {
  if (stage === PRODUCTION_STAGE) return '';
  const clean = stage
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');
  return `-${clean || 'stage'}`.slice(0, 40).replace(/-+$/, '');
};

/** Worker name: `lao` in production (https://lao.<subdomain>.workers.dev), `lao-<stage>` otherwise. */
export const workerName = (stage: string) => `lao${stageSuffix(stage)}`;

/** D1 database name: `lao-inquiries` in production, `lao-<stage>-inquiries` otherwise. */
export const databaseName = (stage: string) => `lao${stageSuffix(stage)}-inquiries`;

export const Inquiries = Effect.flatMap(Alchemy.Stage, (stage) =>
  Cloudflare.D1.Database('Inquiries', {
    name: databaseName(stage),
    migrations: './migrations',
  }),
);

export const Website = Cloudflare.Website.Vite(
  'Website',
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage;
    return {
      name: workerName(stage),
      // No `main`: the Worker entry is Solid's SSR handler (the `ssr` environment's
      // `index`), which renders pages and serves "use server" functions at /_server.
      // Static files (JS, CSS, images) are served from assets without running the Worker.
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
