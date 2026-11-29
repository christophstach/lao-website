# La O — María de la O

Portfolio website for **María de la O — “La O”**: professional ballet and contemporary
dancer, visual artist, and gallery associate.

Editorial, monochrome, typographic — huge italic Bodoni set against a dark “plate”, with
`mix-blend-mode: difference` so the name reads as ink on paper and paper on ink. One
oxblood accent, a nod to the flamenco red of a “de la O” name.

## Stack

| Concern       | Tool                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| UI            | [Solid 2](https://github.com/solidjs/solid) (`solid-js`, `@solidjs/web`)                                           |
| Routing       | `@solidjs/router` 2 (config routes, typed `paths`, lazy pages)                                                     |
| Head / meta   | `@solidjs/meta` 2                                                                                                  |
| Data & logic  | [Effect 4](https://effect.website) — `Schema` content validation, typed-error contact program with retry + timeout |
| Build         | Vite 8 + `@solidjs/vite-plugin`                                                                                    |
| Lint / format | [oxlint](https://oxc.rs/docs/guide/usage/linter) + [oxfmt](https://oxc.rs/docs/guide/usage/formatter)              |
| Types         | TypeScript (strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`)                                      |

## Scripts

```bash
npm install
npm run dev           # dev server
npm run build         # typecheck + production build to dist/
npm run preview       # serve the build
npm run lint          # oxlint
npm run format        # oxfmt (write)
npm run check         # format check + lint + typecheck
```

## Pages

- `/` — split hero, discipline marquee, statement, recent stage work, studio preview, gallery band
- `/stage` — filterable repertoire (ballet / contemporary / performance), training, press
- `/studio` — artworks grid with an accessible `<dialog>` lightbox (arrow keys, deep links `/studio#slug`)
- `/about` — portrait, statement, biography, gallery role & projects
- `/contact` — validated form (Effect Schema), direct email / Instagram
- `*` — 404

Everything is bilingual **EN / ES** (auto-detected, persisted) with a light/dark theme
(system default, persisted, no flash on load).

## Design system — tokens

All styling flows from `src/styles/tokens.css`, in three tiers:

1. **Primitive** `--ref-*` — raw values: palette (`paper`, `stone`, `ink`, `oxblood`, `rosin`),
   font families, fluid type scale (`--ref-size-2xs … 5xl` via `clamp()`), spacing, radii,
   durations and dance-inspired easings (`--ref-ease-port-de-bras`, `--ref-ease-releve`).
2. **Semantic** `--sys-*` — intent: `--sys-color-surface`, `--sys-color-ink`,
   `--sys-color-accent`, composite type tokens (`--sys-type-display-xl`, `--sys-type-label` …),
   rhythm (`--sys-space-section`, `--sys-space-gutter`), motion (`--sys-motion-reveal` …).
   **Theming only remaps this tier** (`[data-theme="dark"]`); reduced motion collapses motion tokens.
3. **Component** `--cmp-*` — per-component knobs (`--cmp-button-bg`, `--cmp-hero-split`,
   `--cmp-artwork-*` …) built from semantic tokens.

Rule: components consume `--sys-*` / `--cmp-*` only. Override a component locally by
re-declaring its `--cmp-*` tokens (see `.lightbox .button`).

`src/styles/base.css` provides the reset and primitives built on tokens: type classes
(`.t-display-xl`, `.t-label`, `.t-micro` …), `.container`, `.section`, `.stack`,
`.link-arrow`, `.button`, `.reveal`, `.section-head`.

## Editing content

All copy, credits and works live in **`src/content/data.ts`** and are decoded at startup
against the Effect schema in `src/content/schema.ts` — a missing translation or malformed
year fails loudly in development. UI strings are in `src/i18n/dictionary.ts`.

> ⚠️ The CV, venues, works, press quotes, email and Instagram handle are **placeholder copy**
> written for the initial build. Replace them with María's real details before launch.

### Images

Artworks and the portrait currently render **generative SVG studies** (seeded, deterministic —
`src/components/Artwork.tsx`) so the site looks complete without photography. To use real
images, put files in `public/images/` and set `image: "/images/<file>.jpg"` on an artwork in
`data.ts`; the component switches to a lazy-loaded `<img>` automatically.

## Contact form

Set `VITE_CONTACT_ENDPOINT` (see `.env.example`) to any endpoint that accepts JSON POSTs
(Formspree, Basin, a serverless function …). The Effect program in `src/services/contact.ts`
validates, POSTs with exponential-backoff retries on network errors and a 12 s timeout, and
surfaces typed errors. Without an endpoint it falls back to opening a pre-filled `mailto:`.

## Deploy

Static SPA — deploy `dist/` anywhere. History fallback is preconfigured for Vercel
(`vercel.json`) and Netlify (`public/_redirects`).
