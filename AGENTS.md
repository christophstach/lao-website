# AGENTS.md

Guidance for AI coding agents working in this repository (Claude Code reads it via `CLAUDE.md`).

One-page multilingual (ES/CA/EN) portfolio for the dancer and artist María de la O ("La O"):
`pnpm@12` monorepo (`apps/web`, `packages/ui`, `infra`), Solid 2 in **start mode with SSR**
(`@solidjs/vite-plugin` `start: true, ssr: true, serverFunctions: true`), `@tanstack/solid-router` v2
with `@tanstack/router-plugin`, Effect 4, a `"use server"` function that emails the contact form via
Cloudflare Email Routing, on a Cloudflare Worker deployed with Alchemy v2.

## Commands

Requires Node 24.11.1+ and `pnpm@12` (pinned in `package.json`).

```bash
pnpm install              # also runs `prepare`: effect-tsgo patches typescript + oxlint in node_modules
pnpm dev                  # Vite SSR in Node (apps/web): pages work, contact form answers "unavailable" (no bindings)
pnpm dev:cf               # full stack via `alchemy dev` (infra): SSR + server functions in workerd + local email simulator (mail → `infra/.alchemy/local/email/*.eml`) at http://localhost:1337, no login
pnpm build                # production Vite client + SSR build (apps/web)
pnpm check                # format:check + lint + typecheck + test + build — what CI runs first
pnpm test                 # Vitest 5 (apps/web): unit tests (Node) + jsdom route WCAG checks (@solidjs/testing-library + axe-core)
pnpm test:a11y            # Playwright + axe (apps/web/tests/e2e) against `alchemy dev` on :1337 (reuses a running one locally)
pnpm test:a11y -- -g "stage theme, es"     # single test / describe block by title (also "language URLs")
pnpm test:a11y -- --project=desktop        # one viewport (projects: desktop, mobile)
pnpm plan | deploy | destroy               # Alchemy (infra); production; set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (require explicit user confirmation before deploy/destroy)
```

- `pnpm typecheck` checks all workspace packages (`packages/ui`, `apps/web` + `apps/web/tests`, `infra`)
  sharing `tsconfig.base.json`. Server code gets `cloudflare:workers` and `cloudflare:email` from the
  hand-written `apps/web/src/types/cloudflare-workers.d.ts` (not `@cloudflare/workers-types`, whose
  globals clash with the DOM lib).
- `pnpm exec tsc --version` must show `+effect-tsgo`; if not, re-run `pnpm install` (the patch was lost).
- Playwright: on a fresh machine run `pnpm --filter @lao/web exec playwright install chromium`, or set
  `PW_CHROMIUM_PATH` to an existing Chromium executable.
- CI/CD: `.github/workflows/ci.yml` runs `pnpm check` and Playwright accessibility tests on PRs and
  pushes to `main`. `.github/workflows/deploy.yml` deploys `staging` on pushes to `main` and deploys
  `production` (or `staging`) via manual `workflow_dispatch`. Each GitHub environment has its own
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` for the dedicated `lao` account. Leave both inquiry
  variables unset while email is disabled. `renovate.json` manages pinned action digests and grouped
  ecosystem updates.
  Deploying from a sandboxed agent session whose proxy injects the Cloudflare token fails at asset
  upload — deploy via CI instead.

## Architecture

**Monorepo layout (`pnpm-workspace.yaml`).**

- `apps/web` (`@lao/web`): SolidJS 2.0 + TanStack Solid Router v2 web app, SSR middleware, server
  functions, unit/jsdom-a11y/e2e tests.
- `packages/ui` (`@lao/ui`, source-only): CSS cascade layers (`layers.css`), reset (`reset.css`),
  tiered design tokens (`tokens/primitives.css`, `semantic.css`, `components.css`), and shared UI
  primitives (`Picture`, `SkipLink`).
- `infra` (`@lao/infra`): Alchemy v2 stack (`infra/alchemy.run.ts`) targeting `apps/web`.

**Start mode.** No `index.html` and no client entry: `@solidjs/vite-plugin` generates entries from
`apps/web/src/App.tsx` (default export) wrapped in `apps/web/src/Document.tsx` (the full `<html>` with
static head, inlined CSS, preloaded Fontsource fonts, and `<HydrationScript />`). Locale- and
theme-dependent head tags (title, description, Open Graph text, JSON-LD, `theme-color`) are set in
`SiteLayout.tsx` with `useHead` from `@solidjs/web` — never hard-code them in `Document`.
`apps/web/src/server/middleware.ts` (`start.middleware`) sets a per-request CSP nonce (`event.nonce`),
strict CSP (`default-src 'self'`, `script-src 'nonce-…' 'strict-dynamic'`, `object-src 'none'`,
`base-uri 'none'`), security headers, and non-production `X-Robots-Tag: noindex, nofollow` on every
Worker response; static assets get matching security and cache headers via `apps/web/public/_headers`.
Any inline `<script>` must carry that nonce (`scriptNonce` in `Document.tsx`) or the browser blocks it.
The inline theme script is a typed function (`applyTheme` in `apps/web/src/inline-scripts.ts`), rendered
by `inlineScript(fn, ...jsonArgs)`: never write JavaScript in strings. Pages are server-rendered by the
Worker and hydrated. Code that touches `window`/`document` must run in effects, `onSettled`, or event
handlers, or branch on `isServer` — never at module or component top level.

**No hacks (owner's rule).** Use only documented, public APIs of Solid, TanStack Router, Vite, and the
platform, the way they are meant to be used: no internals (`_$HY`, …), no rewriting framework output, no
reliance on undocumented behaviour, no polling or timing tricks, no workarounds that exist only to win a
measurement. Everything stays fully type-safe.

**Router: `@tanstack/solid-router` v2 + `@tanstack/router-plugin`.** File-based routes live in
`apps/web/src/routes/` with generated `apps/web/src/routeTree.gen.ts` (`target: 'solid'`,
`autoCodeSplitting: true`):

- `__root.tsx`: `shellComponent: SiteLayout`, `component: Outlet`, `notFoundComponent: NotFoundPage`.
- `{-$locale}.tsx`: optional locale segment matching `/` (Spanish), `/ca` (Catalan), and `/en` (English)
  so switching language keeps `PortfolioPage` mounted; any other locale segment calls
  `notFound({ throw: true })`, rendering `NotFoundPage` (`httpStatus(404)`, `noindex`) inside `SiteLayout`.
- `apps/web/src/router.ts` creates a per-request memory-history router on the server (seeded from
  `getRequestEvent()?.request.url`) and browser-history router on the client.
- Language links and the 404 home link use TanStack `<Link>` (`resetScroll={false}` on the language
  switch). In-page anchors (`${localePath(locale)}#movement`, …) stay native `<a>` elements so hash
  navigation moves focus (the skip link relies on this).
- `apps/web/src/server/middleware.ts` redirects `/ca/` → `/ca`, `/en/` → `/en`, and `/` → `/ca` or `/en`
  based on the `lao_locale` cookie or `Accept-Language` (`Vary: Cookie, Accept-Language`).

**Single store.** `SiteLayout` creates one store (`apps/web/src/store/portfolio-store.ts`,
`createPortfolioStore` — uses `useLocation()` from `@tanstack/solid-router`, so it lives inside the
router) and provides it with `<PortfolioContext value={store}>`; components read it with
`usePortfolioStore()`.

**Content and i18n live in `apps/web/src/content/`**: `works.ts` (contact details, works, archive) and
`ui-copy.ts` (`UI_COPY`, assembled from `i18n/es.ts`, `ca.ts`, `en.ts`, typed by `i18n/types.ts`). Works
and archive entries are checked with `satisfies ReadonlyArray<typeof XSchema.Encoded>` and decoded once
at startup with `Schema.decodeSync`. Components must not contain hard-coded user-facing strings.

**SEO & Social Assets** live in `apps/web/src/shared/seo.ts` and `apps/web/public/`: `SiteLayout`'s
`useHead` sets `robots`, canonical, `hreflang` alternates, Open Graph (`og-image.jpg`, 1200×630),
Twitter `summary_large_image`, and JSON-LD (`WebSite`, `ProfilePage`, `Person`, works). Static assets
include `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `manifest.webmanifest`, and `og-image.jpg`.
Middleware serves `/robots.txt` and `/sitemap.xml`; non-production stages (`APP_STAGE !== 'production'`,
`staging`, `preview`, `dev`, localhost, non-production `*.workers.dev`) serve `X-Robots-Tag: noindex, nofollow`
and `Disallow: /` in `/robots.txt`.

**Styling, `@layer`, and Fontsource.** Cascade order is declared in `packages/ui/src/styles/layers.css`:
`@layer reset, tokens, base, components, motion;`. Tokens live in `packages/ui/src/styles/tokens/`
(`primitives.css` → `semantic.css` → `components.css`); component styles live in
`apps/web/src/styles/components/` and consume semantic/component tokens only, never `--palette-*`. Fonts
are self-hosted via Fontsource variable packages (`@fontsource-variable/cormorant-garamond`,
`plus-jakarta-sans`, `jetbrains-mono`) with hero Latin subsets preloaded in `Document.tsx` via `?url`
imports. All CSS is inlined into `<head>` (`global.css?inline`) for zero render-blocking stylesheet
requests; `App.tsx` imports `global.css` in dev for HMR.

**Preferences, Effect services, and Contact form.** Preferences are cookies (`lao_locale`, `lao_theme`).
`apps/web/src/runtime/app-runtime.ts` builds the client/SSR `ManagedRuntime` (`PreferencesLive`,
`InquiryLive`); `apps/web/src/server/runtime.ts` builds the Worker runtime (`InquiryServicesLive`).
`apps/web/src/server/submit-inquiry.ts` (`"use server"`) validates with `InquiryRequestSchema`, checks
honeypot and rate limit (`INQUIRY_RATE_LIMIT`), and emails via Cloudflare Email Routing (`INQUIRY_EMAIL`).
`apps/web/src/shared/` and `apps/web/src/content/` must stay free of DOM/Node/Solid imports.

**Cloudflare (`infra/alchemy.run.ts`).** `Cloudflare.Website.Vite` points `rootDir` at `apps/web`, sets
`APP_STAGE: stage`, and deploys Worker `lao` (`production`) or `lao-staging` (`staging`). State store:
`Cloudflare.state()` for remote deploys, `localState()` under `alchemy dev`. Constraint from the owner:
**only Cloudflare free-tier features** (no Logpush, no paid limits/placement; workers.dev URL).

## Solid 2 / Effect 4 specifics

- Read `node_modules/solid-js/skills/` when writing Solid 2 code.
- JSX comes from `@solidjs/web` (`jsxImportSource`); `render`, `Portal`, `useHead`, `httpStatus` come
  from there.
- `<For>` default is keyed: callback receives the item value and index accessor.
- `createEffect(compute, apply)` — two arguments; lifecycle setup/teardown goes in `onSettled`.
- Classes use `class={['a', { b: cond }]}` (no `classList`). Boolean `aria-*` values are `'true'`/`'false'`.
- Effect 4 names: `Schema.Literals([...])`, `.check(Schema.isMinLength(…))`, `Schema.decodeEffect` /
  `decodeUnknownEffect`, `Context.Service`, `Effect.timeoutOrElse`.

## Type-safety & lint rules (enforced; CI fails otherwise)

oxlint runs with `--type-aware --deny-warnings`, `@effect/tsgo`'s `recommended` preset, and
`correctness`/`suspicious`/`perf`/`pedantic` as errors plus all `jsx-a11y` rules. Errors include any
`as` assertion, `!` non-null assertion, `@ts-ignore`/`@ts-expect-error`/`@ts-nocheck`, explicit `any`,
and `no-unsafe-*`. Narrow with type guards or decode `unknown` with `Schema`.

## Placeholders

`CONTACT.email` (the Instagram handle `mariadelao.dc` is real), `[Gallery Name]`, `[Venue]`, `[City]`
and the bracketed biography in `apps/web/src/content/` are placeholders awaiting María's real details;
images in `apps/web/public/images/` are stand-ins.
