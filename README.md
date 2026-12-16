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
| Hosting       | **Cloudflare** (Worker: SSR + server functions, static assets, Email Routing), deployed with **Alchemy** v2            |

## Requirements

- **Node.js 24.11.1+** (Alchemy needs it; the site itself also builds on Node 22).
- For deploying: a free Cloudflare account.

## Local development

```bash
npm install
npm run dev        # Vite with SSR in Node — fastest for design work; the form answers "unavailable"
npm run dev:cf     # full stack via Alchemy: SSR + server functions in workerd at :1337
```

`npm run dev:cf` runs everything locally (Workers runtime + a local email simulator) and needs no
Cloudflare account. Inquiries sent there are written to `.alchemy/local/email/*.eml` instead of
being delivered.

## Quality checks

```bash
npm run check      # typecheck (site, tests, infra) + oxlint + oxfmt --check
npm run lint:fix
npm run format
npm run build
npm test           # unit tests (Vitest)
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

Two layers, both run automatically on pushes to `main` and pull requests
(`.github/workflows/deploy.yml`):

- **Lint** (`npm run lint`): all 36 oxlint `jsx-a11y` rules on the source — alt text, ARIA
  usage, labels, keyboard handlers, link text, `tabindex`, and more.
- **Rendered page** (`npm run test:a11y`): Playwright opens the site served by `alchemy dev`
  (server-rendered, with the real server function and the local email simulator) and runs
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
  shared/      pure code used by browser, SSR and Worker: schemas.ts (Effect Schema), errors.ts,
               preferences.ts (locales, cookies), seo.ts
  content/     works.ts (contact, works, archive), ui-copy.ts + i18n/{es,ca,en}.ts (all UI text, one file per language)
  services/    preferences.ts (locale/theme cookies), inquiry-client.ts (contact form client)
  server/      submit-inquiry.ts ("use server") → inquiries.ts (validation, rate limit, email),
               inquiry-mail.ts (the MIME message);
               middleware.ts (CSP nonce, security headers, language redirects)
  runtime/     Effect runtime (app-runtime.ts)
  store/       portfolio-store.ts (the Solid store: locale, theme, filters, menu, lightbox)
  components/  SiteLayout (router root: store, head tags), page sections, menu and lightbox
  styles/      tokens/ (primitives → semantic → components), reset.css, components/ (one CSS file per component)
alchemy.run.ts Cloudflare infrastructure (Alchemy stack)
```

## Deploying to Cloudflare (free tier only)

Everything in `alchemy.run.ts` stays within Cloudflare's **free plan**:

| Resource               | Free-plan allowance                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| Worker + static assets | 100k Worker requests/day (page views + form submissions). Static files are free and don't count. |
| Email Routing          | Free; `send_email` delivers to verified destination addresses on the account                     |
| Rate Limiting binding  | Free; per-IP throttle of the contact form                                                        |
| Workers Logs           | Included (Logpush, which is paid, is turned off)                                                 |
| URL                    | Free `*.workers.dev` subdomain                                                                   |

For remote operations, set `CLOUDFLARE_ACCOUNT_ID` to the dedicated `lao` account ID and
`CLOUDFLARE_API_TOKEN` to a token scoped to that account. Keep both out of version control.
The npm scripts target **production**. For staging use `npx alchemy plan --stage staging`
and `npx alchemy deploy --stage staging`.

```bash
npm run plan       # preview what will be created
npm run deploy     # create/update everything; prints the site URL
npm run destroy    # remove everything again
```

**State.** Alchemy records what it deployed in a state store inside your Cloudflare account
(`Cloudflare.state()`), so nothing important lives only on one computer and deploys work the
same from any machine or CI. The `lao` account is already initialized. In a fresh account, run
`npx alchemy state bootstrap --backend cloudflare --no-input` once before the first plan.
The store consists of a small
`alchemy-state-store` Worker backed by a SQLite Durable Object, plus 2 secrets in Cloudflare's
Secrets Store. All of it is available on the free plan (Durable Objects: SQLite backend, 5 GB;
Secrets Store: 100 secrets per account). `npm run dev:cf` uses throwaway local state in
`.alchemy/` instead, so local development needs no Cloudflare login.

**Releases.** Pull requests run checks, accessibility tests and a production build without
deployment credentials. Passing pushes to `main` deploy staging. To release production, open
Actions → Deploy → Run workflow, select `main` and choose `production`. Select `staging` to
redeploy staging manually. Each environment serializes its own deployments.

| GitHub environment and Alchemy stage | Worker URL                                    |
| ------------------------------------ | --------------------------------------------- |
| staging                              | `https://lao-staging.lao-website.workers.dev` |
| production                           | `https://lao.lao-website.workers.dev`         |

Both GitHub environments allow only `main`. Set `CLOUDFLARE_ACCOUNT_ID` and a separate
`CLOUDFLARE_API_TOKEN` in each environment's secrets. Scope tokens to the `lao` account with
Workers Scripts and Secrets Store **Edit** and Account Settings **Read**. CI verifies the
account name before planning and deploying. Staging returns `X-Robots-Tag: noindex`.
Email stays disabled with both inquiry variables unset. To enable it later, also grant
Email Routing Addresses **Edit** and configure the sender and inbox below.

## Contact form

The form calls the server function `submitInquiry` (`src/server/submit-inquiry.ts`), which runs in
the Worker. It:

- validates with the same Effect `Schema` as the browser (`src/shared/schemas.ts`);
- accepts calls only from the site's own origin (built into Solid's server functions) and caps
  the input at 16 KB;
- drops bot submissions caught by a hidden honeypot field;
- rate-limits to 3 inquiries per minute per IP (Cloudflare Rate Limiting binding; nothing is
  stored);
- emails the inquiry to the configured inbox through Cloudflare Email Routing (`send_email`
  binding) and returns a reference number. Reply-To is the sender, so answering the email answers
  them. Nothing is stored on Cloudflare.

**Configuring the inbox.** Two settings, read when deploying (shell environment, `.env`, or — for the
CI deploy — environment variables under Settings → Environments):

| Variable             | Meaning                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `INQUIRY_TO_EMAIL`   | Where inquiries go. Any address; registered as an Email Routing destination address.          |
| `INQUIRY_FROM_EMAIL` | Sender, e.g. `web@your-domain.com`, on a domain in this Cloudflare account with Email Routing |

Email Routing only sends from a domain that is on Cloudflare, so this needs a domain in the account
(adding a domain and Email Routing are free; the site itself can stay on `workers.dev`). One-time setup:

1. Cloudflare dashboard → your domain → **Email → Email Routing** → enable it (adds the MX/SPF
   records). The sender address needs no mailbox or routing rule.
2. Set both variables and deploy. The first deploy with a new `INQUIRY_TO_EMAIL` registers it and
   Cloudflare emails it a verification link; **click it** — until then sending fails and the form
   answers "unavailable" (logged in Workers Logs as `Inquiry email unavailable`).

Both are optional: while either is unset, the site deploys without the email bindings and the form
answers "unavailable" — set them once the domain exists. To change the inbox, change
`INQUIRY_TO_EMAIL` and deploy again (and verify the new address).

## Personalizing content

Edit `src/content/works.ts` (UI text: `src/content/i18n/es.ts`, `ca.ts`, `en.ts`): replace the placeholders (`[Gallery Name]`, `[Venue]`, `[City]`,
the bracketed biography note, and `CONTACT.email` / `CONTACT.instagram`) and drop María's
photography into `public/images/`. Content is validated with Effect `Schema` at startup, so a
missing translation or malformed entry fails loudly in development.
