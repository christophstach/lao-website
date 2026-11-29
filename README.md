# María de la O (`La O`) — Portfolio Website

Editorial portfolio for **María de la O** (known as **La O**) — professional ballet and contemporary dancer, visual artist, and art gallery collaborator.

## Stack

- **SolidJS 2.0** (`solid-js@^2.0.0`, `@solidjs/web@^2.0.0`) — fine-grained signals, memos, accessor `<For>`, and split `createEffect(source, fn)`.
- **Effect TS 4.x** (`effect@^4.1.7`) — typed `Schema` models, `Data.TaggedError`, `Context.Tag` services (`PortfolioService`, `PreferencesService`, `InquiryService`), and `ManagedRuntime`.
- **Oxlint & Oxfmt** — configured via `.oxlintrc.json`, `.oxfmtrc.json`, and `.vscode/settings.json`.
- **Token-Based CSS Design System** — 3-tier CSS custom properties (`primitives.css` → `semantic.css` → `components.css`) powering **Gallery Daylight** and **Stage Nocturne** themes.

## Local Development

```bash
npm install
npm run dev
```

## Quality Checks

```bash
npm run check        # typecheck + oxlint + oxfmt --check
npm run lint:fix     # auto-fix with oxlint
npm run format       # format with oxfmt
```

## Push to GitHub (`lao-website`)

This archive includes an initialized local Git repository on branch `main`. Create the empty repository `lao-website` on GitHub, then push:

```bash
unzip lao-website.zip
cd lao-website
git remote set-url origin https://github.com/christophstach/lao-website.git
git push -u origin main
```

*(Swap `christophstach` with your GitHub username or SSH URL `git@github.com:<user>/lao-website.git` if needed.)*

## Personalizing Content

Edit `src/domain/content.ts` to replace the bracketed slots (`[Gallery Name]`, `[City]`, `[hello@mariadelao.art]`, `[@lao.art]`, and full biography) and drop María de la O's photography into `public/images/`.
