# María de la O (`La O`) — Portfolio Website

Editorial one-page portfolio for **María de la O** (known as **La O**): professional ballet and
contemporary dancer, visual artist, and art gallery collaborator. Bilingual (EN / ES), with a
light **Gallery** theme and a dark **Stage** theme.

## Stack

| Concern       | Tool                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| UI            | **Solid 2** (`solid-js`, `@solidjs/web`) + Vite 8; `@solidjs/vite-plugin` start mode: streaming SSR + server functions |
| Logic         | **Effect 4**: `Schema` validation, tagged errors, services + `ManagedRuntime`                                          |
| Lint / format | **oxlint** + **oxfmt**                                                                                                 |
| Styling       | Token-based CSS: `primitives.css` → `semantic.css` → `components.css`                                                  |
| Hosting       | **Cloudflare** (Worker: SSR + server functions, static assets, D1), deployed with **Alchemy** v2                       |

## Requirements

- **Node.js 24.11.1+** (Alchemy needs it; the site itself also builds on Node 22).
- For deploying: a free Cloudflare account.

## Local development

```bash
npm install
npm run dev        # Vite with SSR in Node — fastest for design work; the form answers "unavailable"
npm run dev:cf     # full stack via Alchemy: SSR + server functions in workerd + local D1 at :1337
```

`npm run dev:cf` runs everything locally (Workers runtime + a local D1 database) and needs no
Cloudflare account.

## Quality checks

```bash
npm run check      # typecheck (site, tests, infra) + oxlint + oxfmt --check
npm run lint:fix
npm run format
npm run build
npm run test:a11y  # accessibility tests in a real browser (see below)
```

## Type safety

- `typescript` is patched by `@effect/tsgo` (the `prepare` script runs `effect-tsgo patch` on
  every `npm install`), so `tsc` reports Effect-specific diagnostics alongside normal type
  errors. `npx tsc --version` shows `…+effect-tsgo…` when the patch is active.
- All tsconfigs (site incl. server code, tests, Alchemy) load the `@effect/language-service` plugin.
- All four tsconfigs are `strict`, plus `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride` and `noFallthroughCasesInSwitch`.
- oxlint runs type-aware with Effect's `recommended` preset and these rules as errors:
  - **no `any`**: none written (`no-explicit-any`) and none inherited from libraries —
    `no-unsafe-assignment`, `-member-access`, `-call`, `-return`, `-argument` stop an `any`
    from `JSON.parse`, `response.json()` etc. from spreading; type it as `unknown` and decode.
  - **no escape hatches**: no `as` casts, no `!` non-null assertions, no `@ts-ignore`,
    `@ts-expect-error` or `@ts-nocheck`.
  - **exhaustiveness and promises**: switches must cover every case; no floating or
    misused promises; only `Error`s may be thrown.
- In VS Code, install the TypeScript 7 (native preview) extension; `.vscode/settings.json`
  already points it at the patched compiler.

## Accessibility checks

Two layers, both run automatically on every push and pull request
(`.github/workflows/checks.yml`):

- **Lint** (`npm run lint`): all 36 oxlint `jsx-a11y` rules on the source — alt text, ARIA
  usage, labels, keyboard handlers, link text, `tabindex`, and more.
- **Rendered page** (`npm run test:a11y`): Playwright opens the site served by `alchemy dev`
  (server-rendered, with the real server function and a local D1) and runs
  [axe-core](https://github.com/dequelabs/axe-core) against WCAG 2.0–2.2 A/AA plus best
  practices. It covers both themes × all three languages × desktop and mobile, and each interactive
  state: the open menu, the artwork viewer, the contact form showing errors, and after sending.
  A keyboard test checks the skip link and that focus stays in the menu until Escape; the
  language-URL tests cover the switch between `/`, `/ca` and `/en`, the redirects and the 404 page.

First run on a new machine: `npx playwright install chromium`. To reuse an existing Chromium,
set `PW_CHROMIUM_PATH` to its executable.

## Project layout

```
src/
  App.tsx      the app (start mode entry): the router; Document.tsx: <html>, head, fonts, theme script
  router.ts    @solidjs/router: / (Spanish), /ca (Catalan), /en (English), everything else 404
  pages/       PortfolioPage (the one-page site), NotFoundPage
  domain/      schemas.ts (Effect Schema, shared by client and server), content.ts, preferences.ts
  services/    preferences.ts (locale/theme cookies), inquiry.ts (contact form client)
  server/      submit-inquiry.ts ("use server") → inquiries.ts (validation, rate limit, D1);
               middleware.ts (CSP nonce, security headers, language redirects)
  runtime/     Effect runtime + Solid store
  components/  SiteLayout (router root: store, head tags), page sections, menu and lightbox
  styles/      tokens/ (primitives → semantic → components), reset.css, layout.css
migrations/    D1 SQL migrations (applied automatically on deploy)
alchemy.run.ts Cloudflare infrastructure (Alchemy stack)
```

## Deploying to Cloudflare (free tier only)

Everything in `alchemy.run.ts` stays within Cloudflare's **free plan**:

| Resource                  | Free-plan allowance                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| Worker + static assets    | 100k Worker requests/day (page views + form submissions). Static files are free and don't count. |
| D1 database (`Inquiries`) | 5 GB storage, 5M rows read and 100k rows written per day                                         |
| Workers Logs              | Included (Logpush, which is paid, is turned off)                                                 |
| URL                       | Free `*.workers.dev` subdomain                                                                   |

First time only, log in:

```bash
npx alchemy profile edit --add Cloudflare   # opens a browser (or paste an API token)
```

Then:

```bash
npm run plan       # preview what will be created
npm run deploy     # create/update everything; prints the site URL
npm run destroy    # remove everything again
```

**State.** Alchemy records what it deployed in a state store inside your Cloudflare account
(`Cloudflare.state()`), so nothing important lives only on one computer and deploys work the
same from any machine or CI. On the first deploy Alchemy sets it up once per account: a small
`alchemy-state-store` Worker backed by a SQLite Durable Object, plus 2 secrets in Cloudflare's
Secrets Store. All of it is available on the free plan (Durable Objects: SQLite backend, 5 GB;
Secrets Store: 100 secrets per account). `npm run dev:cf` uses throwaway local state in
`.alchemy/` instead, so local development needs no Cloudflare login.

**Automatic deploys.** The `deploy` job in `.github/workflows/checks.yml` deploys stage `prod` after
every successful push to `main` (or by hand: Actions → Checks → Run workflow). It needs the repository
secret `CLOUDFLARE_API_TOKEN`: an API token with Workers Scripts, D1 and Secrets Store **Edit** and
Account Settings **Read**. The account ID is pinned in `alchemy.run.ts` and the workflow.

## Contact form

The form calls the server function `submitInquiry` (`src/server/submit-inquiry.ts`), which runs in
the Worker. It:

- validates with the same Effect `Schema` as the browser (`src/domain/schemas.ts`);
- accepts calls only from the site's own origin (built into Solid's server functions) and caps
  the input at 16 KB;
- drops bot submissions caught by a hidden honeypot field;
- rate-limits to 5 inquiries per hour per sender (keyed on a SHA-256 hash of the IP — the raw IP
  is never stored);
- stores the inquiry in D1 and returns a reference number.

Read inquiries in the Cloudflare dashboard (**Storage & Databases → D1 → lao-inquiries → Console**):

```sql
SELECT received_at, category, name, email, message FROM inquiries ORDER BY received_at DESC;
```

Inquiries are stored, not emailed. Email notifications can be added later, also for free, with
Cloudflare Email Routing once the site is on a custom domain.

## Personalizing content

Edit `src/domain/content.ts`: replace the placeholders (`[Gallery Name]`, `[Venue]`, `[City]`,
the bracketed biography note, and `CONTACT.email` / `CONTACT.instagram`) and drop María's
photography into `public/images/`. Content is validated with Effect `Schema` at startup, so a
missing translation or malformed entry fails loudly in development.
