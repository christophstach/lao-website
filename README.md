# María de la O (`La O`) — Portfolio Website

Editorial one-page portfolio for **María de la O** (known as **La O**): professional ballet and
contemporary dancer, visual artist, and art gallery collaborator. Multilingual (ES / CA / EN), with a
light **Gallery** theme and a dark **Stage** theme.

## Stack

| Concern       | Tool                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Workspace     | `pnpm@12` monorepo (`apps/web`, `packages/ui`, `infra`), Node 24, ESM                                                  |
| UI & SSR      | **SolidJS 2.0** (`solid-js`, `@solidjs/web`) + **Vite 8**; `@solidjs/vite-plugin` start mode: SSR + server functions   |
| Routing       | **`@tanstack/solid-router` v2** + `@tanstack/router-plugin` (`autoCodeSplitting`, generated `routeTree.gen.ts`)        |
| Logic         | **Effect 4**: `Schema` validation, tagged errors, typed services/layers + `ManagedRuntime`                             |
| Styling       | Pure CSS with `@layer` cascade layers, tiered tokens in `packages/ui`, and self-hosted **Fontsource** variable fonts   |
| TypeScript    | **TypeScript 7** + **`@effect/tsgo`** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)             |
| Lint / format | **oxlint** (`--type-aware --deny-warnings`, `correctness`/`suspicious`/`perf`/`pedantic` + `jsx-a11y`) + **oxfmt**     |
| Testing       | **Vitest 5** (Node unit tests + `jsdom` / `@solidjs/testing-library` / `axe-core` WCAG route checks) + **Playwright**  |
| Hosting & IaC | **Cloudflare Workers** (SSR + server functions, static assets, Email Routing), deployed with **Alchemy v2** (`infra/`) |

## Requirements

- **Node.js 24.11.1+** and **`pnpm@12`** (`corepack enable` or `pnpm` installed).
- For deploying: a free Cloudflare account.

## Local development

```bash
pnpm install
pnpm dev           # Vite with SSR in Node (apps/web) — fastest for design work; form answers "unavailable"
pnpm dev:cf        # full stack via Alchemy (infra): SSR + server functions in workerd at http://localhost:1337
```

`pnpm dev:cf` runs everything locally (Workers runtime + a local email simulator) and needs no
Cloudflare account. Inquiries sent there are written to `infra/.alchemy/local/email/*.eml` instead of
being delivered.

## Quality checks

```bash
pnpm check         # format:check + lint + typecheck + test + build
pnpm lint:fix
pnpm format
pnpm build
pnpm test          # Vitest 5: unit tests (Node) + route WCAG checks (jsdom + axe-core)
pnpm test:a11y     # Playwright + axe-core in a real browser against `alchemy dev`
```

## Type safety

- `typescript` and `oxlint` are patched by `@effect/tsgo` (the root `prepare` script runs
  `effect-tsgo patch --typescript --oxlint` on `pnpm install`). `pnpm exec tsc --version` prints
  `…+effect-tsgo…` when active.
- All tsconfigs inherit `tsconfig.base.json` (`strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
  `verbatimModuleSyntax`, `@effect/language-service`).
- `oxlint` runs type-aware with `--deny-warnings`, Effect's `recommended` preset, `correctness` /
  `suspicious` / `perf` / `pedantic` as errors, and all `jsx-a11y` rules. No `any`, no `as`
  assertions, no `!` non-null assertions, and no `@ts-*` suppression comments.

## Accessibility checks

Three layers run in CI (`.github/workflows/ci.yml`):

- **Lint** (`pnpm lint`): all `jsx-a11y` rules on source files.
- **Route WCAG checks** (`pnpm test`): Vitest `jsdom` + `@solidjs/testing-library` + `axe-core`
  runs WCAG 2.0–2.2 A/AA checks on `/`, `/ca`, `/en`, and `/no-such-page`.
- **Full browser E2E** (`pnpm test:a11y`): Playwright opens the rendered site from `alchemy dev`
  and runs `@axe-core/playwright` across both themes × all three languages × desktop and mobile,
  including interactive states (menu, lightbox, contact form errors and submission), keyboard
  navigation, language URLs, redirects, and 404 handling.

First run on a new machine: `pnpm --filter @lao/web exec playwright install chromium` (or set
`PW_CHROMIUM_PATH`).

## Project layout

```
apps/web/
  public/          static assets: _headers, favicon.ico, favicon.svg, apple-touch-icon.png,
                   manifest.webmanifest, images/
  src/
    App.tsx        start mode app entry (TanStack RouterProvider)
    Document.tsx   <html>, static head, preloaded Fontsource fonts, inlined CSS, nonce theme script
    router.ts      createAppRouter (memory history for SSR/tests, browser history in client)
    routes/        file-based TanStack routes (__root.tsx, {-$locale}.tsx) → routeTree.gen.ts
    pages/         PortfolioPage, NotFoundPage
    shared/        pure shared code: schemas.ts, errors.ts, preferences.ts, seo.ts
    content/       works.ts, images.ts, ui-copy.ts + i18n/{es,ca,en}.ts
    services/      preferences.ts, inquiry-client.ts
    server/        submit-inquiry.ts ("use server"), inquiries.ts, inquiry-services.ts,
                   inquiry-mail.ts, runtime.ts, middleware.ts (CSP, headers, redirects, noindex)
    runtime/       Effect ManagedRuntime (app-runtime.ts)
    store/         portfolio-store.ts
    components/    SiteLayout, page sections, Header, MenuOverlay, Lightbox, Photo, LanguageSwitch
    styles/        global.css (@layer orchestration + Fontsource imports), motion.css, components/
  tests/           unit/ (Vitest Node), a11y/ (Vitest jsdom + axe-core), e2e/ (Playwright)
packages/ui/       source-only shared UI primitives (Picture, SkipLink) + @layer tokens & reset CSS
infra/             Alchemy v2 Cloudflare infrastructure (alchemy.run.ts)
```

## Deploying to Cloudflare (free tier only)

Everything in `infra/alchemy.run.ts` stays within Cloudflare's **free plan**:

| Resource               | Free-plan allowance                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| Worker + static assets | 100k Worker requests/day (page views + form submissions). Static files are free and don't count. |
| Email Routing          | Free; `send_email` delivers to verified destination addresses on the account                     |
| Rate Limiting binding  | Free; per-IP throttle of the contact form                                                        |
| Workers Logs           | Included (Logpush, which is paid, is turned off)                                                 |
| URL                    | Free `*.workers.dev` subdomain                                                                   |

For remote operations, set `CLOUDFLARE_ACCOUNT_ID` to the dedicated `lao` account ID and
`CLOUDFLARE_API_TOKEN` to a token scoped to that account.

```bash
pnpm plan          # preview production changes
pnpm deploy        # deploy production (confirm explicitly before running)
pnpm destroy       # tear down production (confirm explicitly before running)
```

**State.** Alchemy stores remote deployment state in Cloudflare (`Cloudflare.state()`). In a fresh
account, run `pnpm --filter @lao/infra exec alchemy state bootstrap --backend cloudflare --no-input`
once before the first plan. The deploy workflow runs the same command before each plan, so the store is
upgraded when a new Alchemy version needs it. `pnpm dev:cf` uses throwaway local state in `infra/.alchemy/`.

**CI/CD & Renovate.**

- `.github/workflows/ci.yml` gates PRs and pushes to `main` with `pnpm check` and `pnpm test:a11y`.
- `.github/workflows/deploy.yml` deploys `staging` on pushes to `main`, and deploys `production`
  (or `staging`) via manual `workflow_dispatch`.
- `renovate.json` pins GitHub Action digests, enforces a 3-day release age, groups ecosystem
  updates, auto-merges non-majors, and requires Dependency Dashboard approval for majors.

| GitHub environment and Alchemy stage | Worker URL                                    |
| ------------------------------------ | --------------------------------------------- |
| staging                              | `https://lao-staging.lao-website.workers.dev` |
| production                           | `https://lao.lao-website.workers.dev`         |

Non-production stages (`staging`, `preview`, `dev`) return `X-Robots-Tag: noindex, nofollow` and
`Disallow: /` in `/robots.txt`.

## Contact form

The form calls `submitInquiry` (`apps/web/src/server/submit-inquiry.ts`), which validates with
`InquiryRequestSchema`, checks the honeypot, enforces a 3/min per-IP rate limit, and emails via
Cloudflare Email Routing when `INQUIRY_TO_EMAIL` and `INQUIRY_FROM_EMAIL` are configured. Both are
optional; while unset, the form answers "unavailable".

## Personalizing content

Edit `apps/web/src/content/works.ts` and `apps/web/src/content/i18n/{es,ca,en}.ts`, and place
María's photography in `apps/web/public/images/`.
