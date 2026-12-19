import { UI_COPY } from '../content/ui-copy';
import { CONTACT, PORTFOLIO_WORKS } from '../content/works';
import { DEFAULT_LOCALE, INTERNATIONAL_LOCALE, LOCALES, LOCALE_PATH } from './preferences';
import type { Locale, WorkDiscipline } from './schemas';

/**
 * Search-engine and link-preview data shared by the head tags (SiteLayout) and the
 * `/robots.txt` and `/sitemap.xml` answers (server middleware). Pure: no DOM or Node imports.
 * URLs are absolute and built from the request's origin, so every stage describes itself.
 */

/** The site's name (Open Graph `og:site_name`, the WebSite in the structured data). */
export const SITE_NAME = 'María de la O (La O)';

/** Link-preview image: 1200×630, the size Open Graph and X/Twitter cards render best. */
export const OG_IMAGE = { path: '/images/og-image.jpg', width: 1200, height: 630 } as const;

/** The portrait used as the person's image in the structured data (the hero plate). */
const PORTRAIT_IMAGE = '/images/hero-movement.jpg';

export const INSTAGRAM_URL = `https://www.instagram.com/${CONTACT.instagram}/`;

/** Absolute URL of a language's page. */
export const pageUrl = (origin: string, locale: Locale): string => origin + LOCALE_PATH[locale];

/** schema.org type per discipline: the visual works are artworks, the rest creative works. */
const WORK_TYPE: Readonly<Record<WorkDiscipline, string>> = {
  ballet: 'CreativeWork',
  contemporary: 'CreativeWork',
  visual: 'VisualArtwork',
  gallery: 'CreativeWork',
};

/**
 * JSON-LD for a language page (schema.org): the WebSite, this ProfilePage, María as its
 * Person and the works in the archive, linked by `@id` so search engines read one graph.
 */
export const structuredData = (origin: string, locale: Locale): unknown => {
  const copy = UI_COPY[locale];
  const url = pageUrl(origin, locale);
  const personId = `${origin}/#person`;
  const websiteId = `${origin}/#website`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: pageUrl(origin, DEFAULT_LOCALE),
        name: SITE_NAME,
        inLanguage: LOCALES,
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${url}#webpage`,
        url,
        name: copy.meta.title,
        description: copy.meta.description,
        inLanguage: locale,
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: origin + OG_IMAGE.path,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
        },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: 'María de la O',
        alternateName: 'La O',
        url: pageUrl(origin, DEFAULT_LOCALE),
        image: origin + PORTRAIT_IMAGE,
        description: copy.meta.description,
        jobTitle: copy.meta.jobTitles,
        knowsAbout: copy.footer.tagline.split(' · '),
        sameAs: [INSTAGRAM_URL],
      },
      ...PORTFOLIO_WORKS.map((work) => ({
        '@type': WORK_TYPE[work.discipline],
        '@id': `${origin}/#${work.id}`,
        name: work.title[locale],
        description: work.description[locale],
        genre: work.medium[locale],
        image: origin + work.image,
        dateCreated: work.year,
        inLanguage: locale,
        creator: { '@id': personId },
      })),
    ],
  };
};

/**
 * JSON for an inline `<script type="application/ld+json">`: `<` is escaped so no text in it
 * can close the script element.
 */
export const jsonForScript = (value: unknown): string =>
  JSON.stringify(value).replaceAll('<', '\\u003c');

const escapeXml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** `/sitemap.xml`: every language page, each listing all languages as `hreflang` alternates. */
export const sitemapXml = (origin: string): string => {
  const alternates = [
    ...LOCALES.map((locale) => ({ hreflang: locale, href: pageUrl(origin, locale) })),
    { hreflang: 'x-default', href: pageUrl(origin, INTERNATIONAL_LOCALE) },
  ]
    .map(
      (alt) =>
        `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(alt.href)}"/>`,
    )
    .join('\n');
  const urls = LOCALES.map(
    (locale) =>
      `  <url>\n    <loc>${escapeXml(pageUrl(origin, locale))}</loc>\n${alternates}\n  </url>`,
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
};

/**
 * `/robots.txt`: production allows crawling (except `/_server`) and links to the sitemap;
 * non-production stages disallow all crawling.
 */
export const robotsTxt = (origin: string, indexable = true): string =>
  indexable
    ? `User-agent: *
Allow: /
Disallow: /_server

Sitemap: ${origin}/sitemap.xml
`
    : `User-agent: *
Disallow: /
`;
