# AGENTS.md

Guidance for AI coding agents working in this repository (Claude Code reads it via `CLAUDE.md`).

One-page bilingual (EN/ES) portfolio for the dancer and artist María de la O ("La O"): Solid 2 in
**start mode with SSR** (`@solidjs/vite-plugin` `start: true, ssr: true, serverFunctions: true`), Effect 4,
a `"use server"` function that emails the contact form via Cloudflare Email Routing, on a Cloudflare Worker deployed with Alchemy v2.

## Commands

Requires Node 24.11.1+ (Alchemy refuses older; the Vite site alone runs on 22).

```bash
npm install              # also runs `prepare`: effect-tsgo patches typescript + oxlint in node_modules
npm run dev              # Vite SSR in Node: pages work, the contact form answers "unavailable" (no bindings)
npm run dev:cf           # full stack via `alchemy dev`: SSR + server functions in workerd + local email simulator (mail → `.alchemy/local/email/*.eml`) at http://localhost:1337, no login
npm run build
npm run check            # typecheck (3 projects) + oxlint + oxfmt --check — what CI runs first
npm test                 # Vitest unit tests (tests/unit): server inquiry flow + client service, via test layers
npm run test:a11y        # Playwright + axe (tests/e2e) against `alchemy dev` on :1337 (reuses a running one locally)
npm run test:a11y -- -g "stage theme, es"      # single test / describe block by title (also "language URLs")
npm run test:a11y -- --project=desktop         # one viewport (projects: desktop, mobile)
npm run plan | deploy | destroy                # Alchemy; needs `npx alchemy profile edit --add Cloudflare` once
```

- `npm run typecheck` checks three tsconfigs: `tsconfig.json` (all of `src`, client and server code),
  `tests/` (Node types; also covers `tests/playwright.config.ts`), `tsconfig.infra.json` (`alchemy.run.ts`).
  A new file outside these is not type-checked or linted with the right types. Server code gets
  `cloudflare:workers` from the hand-written `src/types/cloudflare-workers.d.ts` (not
  `@cloudflare/workers-types`, whose globals clash with the DOM lib), also `cloudflare:email`.
- `npx tsc --version` must show `+effect-tsgo`; if not, re-run `npm install` (the patch was lost).
- Playwright: on a fresh machine run `npx playwright install chromium`, or set `PW_CHROMIUM_PATH` to an
  existing Chromium executable.
- CI: `.github/workflows/checks.yml` runs `npm ci`, `npm run check`, `npm test`, `npm run test:a11y` on every push/PR;
  its `deploy` job then deploys stage `prod` from `main` (secret `CLOUDFLARE_API_TOKEN`, repository variables
  `INQUIRY_TO_EMAIL` / `INQUIRY_FROM_EMAIL`). Deploying from a
  sandboxed agent session whose proxy injects the Cloudflare token (e.g. Claude Code on the web) fails at
  the asset upload: the proxy overwrites the `Authorization` header on api.cloudflare.com, clobbering
  Cloudflare's upload-session JWT — deploy via CI instead.

## Architecture

**Start mode with authored entries.** No `index.html`. `src/entry-server.tsx` and `src/entry-client.tsx`
(`start.entries`) render `src/App.tsx` inside `src/Document.tsx` (the full `<html>` with the static head,
inline CSS, fonts and `<HydrationScript />`), as the plugin README documents: the server entry returns
`renderToStream(app, { manifest, nonce })` (`virtual:solid-manifest`, `context.nonce`); both wrap the app in
`components/AppErrorBoundary.tsx` (what `productionErrorBoundary` adds to generated entries: HTTP 500 and a
translated message, production only) and `<DevToolbar>` (`start.devtools: false`, so the plugin's own
mount, which would start before hydration, stays off; the client calls `connectDevServer` in dev).
**Use only documented, public APIs of Solid, the router and the plugin** (owner's rule): no `_$HY`, no
rewriting the plugin's output, no reliance on undocumented hydration behaviour; server and client render
the same markup. Locale- and theme-dependent head tags (title, description, Open Graph text,
`theme-color`) are set in `App.tsx` with `useHead` from `@solidjs/web` — never hard-code them in `Document`.
`src/server/middleware.ts` (`start.middleware`) sets a per-request CSP nonce (`event.nonce`) and security
headers on every Worker response; any inline `<script>` must carry that nonce (see `scriptNonce` in
`Document.tsx`) or the browser blocks it. The inline scripts are typed functions in
`src/inline-scripts.ts` (`applyTheme`, `loadApp`), rendered by `inlineScript(fn, ...jsonArgs)` as their
source plus JSON arguments: never write JavaScript in strings. They must use only their parameters and
browser globals; `tests/unit/inline-scripts.test.ts` runs them in an empty sandbox with a fake DOM.
**Loading and hydration** (`src/shared/hydration.ts`): authored entries get no client script injected;
`Document.tsx` writes a nonce'd loader (`loadApp` with `context.clientEntry`) that adds the client entry
after `load`, or at once on an earlier `click`/`keydown`/`focusin`/`input`, which it marks as
`<html data-interacted>`. The client entry waits for that first interaction (captured on `window`, so the
very event reaches the hydrated page), calls `hydrate()`, then sets `<html data-hydrated>`.
`<HydrationScript />` replays clicks made before hydration. A form submitted before hydration is held
back and re-sent through the app (`requestSubmit`) once `data-hydrated` is set (after 8 s it goes natively,
as `method="post"`, never into the URL); a language link clicked before the app arrives navigates
natively. Tests that need the app interact first and wait for `html[data-hydrated]`.
Until hydration the page is the server HTML: anything that must happen at load has to work without the app (CSS, native links, the inline
theme script). Code that touches `window`/`document` must run in
effects, `onSettled` or event handlers, or branch on `isServer` — never at module or component top level.

**Router: one URL per language.** `App.tsx` renders the `@solidjs/router` instance from `src/router.ts`
(`createRouter`, config objects, no `<Route>`/`<A>`): `/` (Spanish, the main language — María is from
Barcelona), `/ca` (Catalan) and `/en` (English, also `hreflang="x-default"`) are one route
(`/:locale?` with `matchFilters`), so switching language keeps the page mounted; every other path is
`pages/NotFoundPage.tsx` (`httpStatus(404)`, `noindex`). `DEFAULT_LOCALE`, `INTERNATIONAL_LOCALE`,
`LOCALES` and `LOCALE_PATH` in `src/shared/preferences.ts` are the single source for this. The server
render reads the request URL by itself. `explicitLinks: true`: only anchors with a `link` attribute are
client-side navigations (the language links, the 404 home link; typed in `src/types/router-links.d.ts`).
In-page anchors (`${localePath(locale)}#movement`, …) stay native so they also move focus (the skip
link) — don't add `link` to them. `src/server/middleware.ts` redirects `/ca/` → `/ca`, `/en/` → `/en`,
and `/` → `/ca` or `/en` when the `lao_locale` cookie or (without one) `Accept-Language` resolves to
that language (`localeFromAcceptLanguage`: q-values respected; `es`, `ca`, `en` map to their page, only
other languages → English, no header → Spanish); `/` is sent with `Vary: Cookie, Accept-Language`.
Crawlers and link previews send no language, so `/` stays the indexable Spanish page. Adding a language:
`LocaleSchema`, `LOCALES`, `LOCALE_PATH`, `LANGUAGE_TO_LOCALE`, the router's `matchFilters`, then
TypeScript and the content decoder demand every translation.

**Single store.** The router's root layout `components/SiteLayout.tsx` creates one store
(`store/portfolio-store.ts`, `createPortfolioStore` — it uses `useLocation()`, so it must live inside the router)
and provides it with `<PortfolioContext value={store}>`; components read it with `usePortfolioStore()`
(default-less context: outside the provider it throws). It holds the locale (derived from the URL path:
`localeFromPath`, falling back to the preference only on the 404 page), theme, discipline filter, menu and
lightbox state, and the derived `copy()` (current-locale UI strings) and `filteredWorks()`. `SiteLayout`
also sets the head tags with `useHead`: title, description, canonical, `hreflang` alternates, Open Graph.

**Content and i18n live in `src/content/`**: `works.ts` (contact details, works, archive) and
`ui-copy.ts` (`UI_COPY`, assembled from one file per language: `i18n/es.ts`, `ca.ts`, `en.ts`, all typed by
`i18n/types.ts`). Works and archive entries are raw arrays checked at
compile time with `satisfies ReadonlyArray<typeof XSchema.Encoded>`, then decoded once at startup with
`Schema.decodeSync`. All UI text is in `UI_COPY.es` / `.ca` / `.en`, typed by the `UiCopy` interface — add
a key there and TypeScript forces every translation. Localized content fields are `{ es, ca, en }`
objects (`LocalizedTextSchema`) indexed with `store.locale()`. The Catalan texts were drafted without a
native speaker: have them proofread. Components must not contain hard-coded user-facing strings.

**SEO** lives in `src/shared/seo.ts` (pure, shared): `SiteLayout`'s `useHead` adds `robots`
(`max-image-preview:large`), Open Graph incl. `og:image` (`public/images/og-image.jpg`, 1200×630) and
X/Twitter card tags with absolute URLs, and a JSON-LD graph (`structuredData`: WebSite, ProfilePage,
Person with Instagram `sameAs`, one CreativeWork/VisualArtwork per work) as a `<script
type="application/ld+json">` — a data block, so the CSP nonce is not needed; `jsonForScript` escapes `<`.
The middleware answers `/robots.txt` and `/sitemap.xml` (all language pages with `hreflang`
alternates) itself, built from the request origin like the canonical links.

**Performance (Lighthouse 100 on mobile and desktop; keep it there).** Photos render through
`components/Photo.tsx` (`<picture>`, `display: contents`): each image in `public/images/` exists as the
original JPEG (progressive, q80), a 680px copy `<name>-680.jpg`, and AVIF versions of both (q60); register
the original's width in `src/content/images.ts`, which also holds the `sizes` per layout slot. Only the hero
photo is `priority` (eager, `fetchpriority="high"`); it is the LCP element, so never hide it at load
(no opacity/clip animation on it or its ancestors). Fonts are self-hosted variable WOFF2 subsets in
`public/fonts/` (`src/styles/fonts.css`, OFL; no Google Fonts request); `Document.tsx` preloads only the
two whose swap would shift the hero (Cormorant normal, Plus Jakarta). Sections below the hero use
`content-visibility: auto`. All CSS is inlined into the `<head>` (`<style>` from
`global.css?inline` in `Document.tsx`, the same string on server and client): first paint needs no
stylesheet request. `App.tsx` imports `global.css` only in development, for hot reload. Measure with a production build (`npm run build && npx vite preview`) behind
compression and some latency; plain localhost skews Lighthouse's simulation.

**Preferences are cookies** (`lao_locale`, `lao_theme`; `src/shared/preferences.ts`). The language is
the URL's; `lao_locale` only remembers an explicit switch (for the `/` redirect and the 404 page's
language). `PreferencesLive` is `PreferencesServerLive` or `PreferencesBrowserLive`, picked by `isServer`
(a build-time constant per Vite environment). `PreferencesService.initial` reads the URL path, then the request cookies/`Accept-Language`, on
the server and `location`/`document.cookie` (+ `<html lang>`) on the client, so hydration matches. Cookies
are written only on an explicit choice; without a theme cookie the client switches to the system theme in
`onSettled`, and the inline script in `Document.tsx` (which hard-codes the cookie name) paints it first.

**Effect services.** `runtime/app-runtime.ts` builds the browser/SSR `ManagedRuntime` from `PreferencesLive`
and `InquiryLive` (contact form client); `server/runtime.ts` builds the Worker's from `InquiryServicesLive`
(`InquiryMailer`, `InquiryRateLimiter` in `server/inquiry-services.ts`, made from the Cloudflare bindings once
per isolate). Services use Effect 4's `Context.Service<Self, Api>()('id')` + `Layer`, are called via
`Service.use(...)`, and multi-step operations are `Effect.fn('name')(function* …)`. Errors are
`Data.TaggedError`s in `shared/errors.ts`. The contact form turns every typed error into a UI status inside
Effect (`Effect.match` + `Match.valueTags`, exhaustive), so a failed `Exit` there is only an interruption
(unmount → `AbortSignal`) or a defect. Logging goes through `Effect.log*`, time through `DateTime.now`.
Unit tests (`tests/unit`, Vitest) swap the live layers for test layers (`Layer.succeed`); `server-only`
is aliased to a stub there.

**Contact form = server function.** `src/server/submit-inquiry.ts` (`"use server"`, async exports only)
is called from `services/inquiry-client.ts`; the plugin compiles it to an RPC to `/_server` (same-origin
protected by `@solidjs/web`). It reads the request (IP, language) via `getRequestEvent()` before any
await and runs `handleInquiry` from `src/server/inquiries.ts` (`import 'server-only'`): decode with the
shared `InquiryRequestSchema` (text fields are `Schema.Trim` + checks, so both sides trim the same way;
the browser decodes with `errors: 'all'` to flag every invalid field), honeypot (`website`), per-IP rate limit (`env.INQUIRY_RATE_LIMIT`, Rate Limiting
binding, 3/minute), then a raw MIME mail built by `src/server/inquiry-mail.ts` (labels from
`UI_COPY.es`, user input only as RFC 2047 encoded-words or a strictly checked Reply-To) sent with
`env.INQUIRY_EMAIL.send(new EmailMessage(…))` (`send_email` binding, Email Routing) from
`env.INQUIRY_FROM` to `env.INQUIRY_TO` — both behind the `InquiryRateLimiter` / `InquiryMailer` services.
Nothing is stored. Bindings come from
`await import('cloudflare:workers')` / `'cloudflare:email'` (externalized in `vite.config.ts`); outside
workerd they are missing and the function returns `{ ok: false, error: 'unavailable' }`. The result is an
`InquiryResultSchema` union the Worker encodes (`receivedAt` is a `DateTime.Utc`, ISO string on the
wire) and the client decodes, never trusts. `src/shared/` (and `src/content/`) must stay free
of DOM/Node/Solid imports since browser, SSR and Worker all use it.

**Cloudflare (`alchemy.run.ts`).** `Cloudflare.Website.Vite` builds both Vite environments and deploys a
Worker with static assets; with no `main`, the Worker entry is Solid's SSR handler (the `ssr`
environment's `index`), which renders pages and serves `/_server`. Static files are served from assets
without invoking the Worker; every page view and form submission counts toward the free 100k
requests/day. The inbox is configurable: `INQUIRY_TO_EMAIL` (registered as an Email Routing destination
address via `Cloudflare.Email.Address`; Cloudflare mails it a verification link to click once) and
`INQUIRY_FROM_EMAIL` (an address on a domain of the account with Email Routing enabled — set up once in
the dashboard, not managed here), read with Effect `Config` at plan/deploy. Both optional: if either is unset or empty the Worker deploys
without the email bindings (the form answers `unavailable`); `alchemy dev` defaults both
to `@example.com` addresses and skips the `Address` resource.
Resource names come from the stage (`workerName` in `alchemy.run.ts`): Worker `lao` for `prod`
(https://lao.christophstach.workers.dev), `lao-<stage>` otherwise.
State store: `Cloudflare.state()` for deploys, local `.alchemy/` under `alchemy dev` (chosen via
`Alchemy.ALCHEMY_DEV`). Constraint from the owner: **only Cloudflare free-tier features** (no Logpush,
no paid limits/placement; workers.dev URL).

**CSS design tokens** in `src/styles/tokens/`: `primitives.css` (raw palette/scales) → `semantic.css`
(roles, remapped per theme via `[data-theme='gallery' | 'stage']`) → `components.css`. Component styles
live in `src/styles/components/` (one file per component/section, each with its own `@media` rules,
imported in cascade order by `global.css`) and must use semantic/component tokens, never `--palette-*`. Contrast is enforced by the
axe tests; `--palette-stone-500` was darkened specifically to pass 4.5:1.

**Motion** (`src/styles/motion.css` keyframes + per-component rules): the hero entrance (CSS only: text
rises in, the photo settles from `scale: 1.06` while fully visible), scroll reveals (`animation-timeline: view()` inside `@supports`), drawn link
underlines, and view transitions via `withViewTransition(kind, update)` in `components/view-transition.ts`
(it sets `<html data-transition=kind>` for CSS, `flush()`es Solid's updates, skips for reduced motion):
`filter` (cards named `work-<id>`), `lightbox` (grid picture ↔ lightbox picture share `lightbox-image`;
Escape goes through `cancel`), `theme` (circular reveal from the toggle, CSS transitions paused) and
`language` (router navigation inside the transition; waits with timers, as frames don't run meanwhile).
Inline names apply only in their own kind of transition (motion.css), so they never paint above others.
Entrance/reveal animations are attached only under `prefers-reduced-motion: no-preference`, use
`backwards` fill (last keyframe = natural style, so content is never left hidden) and animate
`translate`/`scale`, not `transform` (hover uses that). The a11y tests run with reduced motion.

## Solid 2 / Effect 4 specifics (not Solid 1 / Effect 3)

- JSX comes from `@solidjs/web` (`jsxImportSource`); `render`, `Portal` are imported from there.
- `<For>` default is keyed: the callback receives the **item value** (`item.id`), and the index as an accessor.
- `createEffect(compute, apply)` — two arguments; writing signals inside a component body or effect compute
  throws in dev. Lifecycle setup/teardown goes in `onSettled` returning a cleanup.
- Classes use `class={['a', { b: cond }]}` (no `classList`). Boolean `aria-*` values must be the strings
  `'true'`/`'false'`.
- Menu and lightbox are native `<dialog>` elements opened with `showModal()` from an effect; closing goes
  through the store (`onClose`).
- Effect 4 names: `Schema.Literals([...])`, `.check(Schema.isMinLength(…))`, `Schema.decodeEffect` /
  `decodeUnknownEffect`, `Context.Service`, `Effect.timeoutOrElse`.

## Type-safety rules (enforced; CI fails otherwise)

oxlint runs type-aware (`oxlint-tsgolint`) with `@effect/tsgo`'s `recommended` preset, and `tsc` emits
Effect diagnostics via the `@effect/language-service` plugin. Errors include: any `as` assertion, `!`
non-null assertion, `@ts-ignore`/`@ts-expect-error`/`@ts-nocheck`, explicit `any`, and any `any` flowing
from libraries (`no-unsafe-*`). Narrow with `typeof`/`instanceof`/type guards or decode `unknown` with
`Schema`; annotate return types as `unknown` (e.g. `(): unknown => JSON.parse(text)`). Use the typed
`Schema.decode*` when the input type is already known (Effect suggestion `preferTypedSchemaDecoder`).
Switches must be exhaustive. `jsx-a11y` rules (all 36) are on as well.

## Placeholders

`CONTACT.email` (the Instagram handle `mariadelao.dc` is real), `[Gallery Name]`, `[Venue]`, `[City]` and the bracketed biography in
`content.ts` are placeholders awaiting María's real details; images in `public/images/` are stand-ins
(the hero image is reused as work 01).
