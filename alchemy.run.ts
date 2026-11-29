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
 * State is kept locally in `.alchemy/` (see README → Deploying).
 *
 *   npm run plan     # show what would change
 *   npm run deploy   # create / update everything
 *   npm run destroy  # tear it all down
 */
import * as Cloudflare from '@alchemy.run/cloudflare';
import * as Alchemy from 'alchemy';
import { localState } from 'alchemy/State';
import * as Effect from 'effect/Effect';

export const Inquiries = Cloudflare.D1.Database('Inquiries', {
  migrations: './migrations',
});

export const Website = Cloudflare.Website.Vite('Website', {
  main: './worker/index.ts',
  assets: {
    notFoundHandling: 'single-page-application',
    runWorkerFirst: ['/api/*'],
  },
  env: { DB: Inquiries },
  logpush: false,
});

export type WebsiteEnv = Cloudflare.InferEnv<typeof Website>;

export default Alchemy.Stack(
  'lao-website',
  {
    providers: Cloudflare.providers(),
    state: localState(),
  },
  Effect.gen(function* () {
    const site = yield* Website;
    return { url: site.url };
  }),
);
