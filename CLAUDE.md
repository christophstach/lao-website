# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

One-page bilingual (EN/ES) portfolio for the dancer and artist María de la O ("La O"): Solid 2 SPA,
Effect 4, a Cloudflare Worker + D1 for the contact form, deployed with Alchemy v2.

## Commands

Requires Node 24.11.1+ (Alchemy refuses older; the Vite site alone runs on 22).

```bash
npm install              # also runs `prepare`: effect-tsgo patches typescript + oxlint in node_modules
npm run dev              # Vite only, no /api — the contact form cannot submit here
npm run dev:cf           # full stack via `alchemy dev`: Worker + local D1 at http://localhost:1337, no Cloudflare login
npm run build
npm run check            # typecheck (4 projects) + oxlint + oxfmt --check — what CI runs first
npm run test:a11y        # Playwright + axe; builds and serves via `vite preview` on :4174
npm run test:a11y -- -g "stage theme, es"      # single test / describe block by title
npm run test:a11y -- --project=desktop         # one viewport (projects: desktop, mobile)
npm run plan | deploy | destroy                # Alchemy; needs `npx alchemy profile edit --add Cloudflare` once
```

- `npm run typecheck` checks four separate tsconfigs: `tsconfig.json` (src, browser), `worker/` (Workers
  types), `tests/` (Node types; also covers `tests/playwright.config.ts`), `tsconfig.infra.json`
  (`alchemy.run.ts`). A new file outside these is not type-checked or linted with the right types.
- `npx tsc --version` must show `+effect-tsgo`; if not, re-run `npm install` (the patch was lost).
- Playwright: on a fresh machine run `npx playwright install chromium`, or set `PW_CHROMIUM_PATH` to an
  existing Chromium executable.
- CI: `.github/workflows/checks.yml` runs `npm ci`, `npm run check`, `npm run test:a11y` on every push/PR;
  its `deploy` job then deploys stage `prod` from `main` (secret `CLOUDFLARE_API_TOKEN`). Deploying from a
  Claude Code cloud session fails at the asset upload: the session proxy overwrites the `Authorization`
  header on api.cloudflare.com, clobbering Cloudflare's upload-session JWT — deploy via CI instead.

## Architecture

**Single store, no router.** `App.tsx` creates one store (`runtime/state.ts`, `createPortfolioStore`)
and passes it as `store` to every section component. It holds locale, theme, discipline filter, menu
and lightbox state, and the derived `copy()` (current-locale UI strings) and `filteredWorks()`.
Navigation is in-page anchors (`#movement`, `#contact`, …).

**Content and i18n live in `src/domain/content.ts`.** Works and archive entries are raw arrays checked at
compile time with `satisfies ReadonlyArray<typeof XSchema.Encoded>`, then decoded once at startup with
`Schema.decodeSync`. All UI text is in `UI_COPY.en` / `UI_COPY.es`, typed by the `UiCopy` interface — add
a key there and TypeScript forces both translations. Bilingual content fields are `{ en, es }` objects
indexed with `props.store.locale()`. Components must not contain hard-coded user-facing strings.

**Effect services.** `runtime/app-runtime.ts` builds a `ManagedRuntime` from `PreferencesLive` (theme/locale
in localStorage) and `InquiryLive` (contact form client). Services use Effect 4's
`Context.Service<Self, Api>()('id')` + `Layer.succeed`, and are called via `Service.use(...)` through
`appRuntime.runSync` / `runPromiseExit`. Errors are `Data.TaggedError`s in `domain/errors.ts`; the
contact form inspects `exit.cause.reasons` to tell validation failures (per-field) from network/server ones.

**One schema, two runtimes.** `src/domain/schemas.ts` is imported by both the browser
(`services/inquiry.ts`) and the Worker (`worker/index.ts`), so the inquiry is validated identically on
both sides. Keep it free of DOM/Node imports. `index.html` also has an inline script duplicating the
localStorage keys (`lao:theme`, `lao:locale`) to apply the theme before first paint — keep them in sync.

**Cloudflare (`alchemy.run.ts`).** `Cloudflare.Website.Vite` builds the Vite app and deploys it as a Worker
with static assets; `main: './worker/index.ts'` is the Worker entry, but `runWorkerFirst: ['/api/*']`
means only `/api/*` executes it — everything else is served from assets (free, not counted against the
Workers quota). The D1 database `Inquiries` is bound as `env.DB`; `migrations/*.sql` apply in numeric order
on deploy and on `alchemy dev`. The Worker validates, checks `Origin`, caps body size, drops honeypot
(`website` field) submissions, rate-limits per SHA-256 IP hash, and inserts into `inquiries`.
Resource names come from the stage (`workerName` / `databaseName` in `alchemy.run.ts`): Worker `lao` and D1
`lao-inquiries` for `prod` (https://lao.christophstach.workers.dev), `lao-<stage>` / `lao-<stage>-inquiries`
otherwise. Renaming a D1 database replaces it (data lost) — export rows first.
State store: `Cloudflare.state()` for deploys, local `.alchemy/` under `alchemy dev` (chosen via
`Alchemy.ALCHEMY_DEV`). Constraint from the owner: **only Cloudflare free-tier features** (no Logpush,
no paid limits/placement; workers.dev URL).

**CSS design tokens** in `src/styles/tokens/`: `primitives.css` (raw palette/scales) → `semantic.css`
(roles, remapped per theme via `[data-theme='gallery' | 'stage']`) → `components.css`. Component styles
in `layout.css` must use semantic/component tokens, never `--palette-*`. Contrast is enforced by the
axe tests; `--palette-stone-500` was darkened specifically to pass 4.5:1.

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

`CONTACT` (email, Instagram), `[Gallery Name]`, `[Venue]`, `[City]` and the bracketed biography in
`content.ts` are placeholders awaiting María's real details; images in `public/images/` are stand-ins
(the hero image is reused as work 01).
