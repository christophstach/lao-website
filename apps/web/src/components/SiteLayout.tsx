import { SkipLink } from '@lao/ui';
import { useHead } from '@solidjs/web';
import type { HeadTag, JSX } from '@solidjs/web';

import { UI_COPY } from '../content/ui-copy';
import { INTERNATIONAL_LOCALE, LOCALES, THEME_COLOR } from '../shared/preferences';
import type { Locale } from '../shared/schemas';
import { OG_IMAGE, SITE_NAME, jsonForScript, structuredData } from '../shared/seo';
import { PortfolioContext, createPortfolioStore } from '../store/portfolio-store';
import { Footer } from './Footer';
import { Header } from './Header';
import { Lightbox } from './Lightbox';
import { MenuOverlay } from './MenuOverlay';

interface SiteLayoutProps {
  readonly children?: JSX.Element;
}

/**
 * The router's root layout: always mounted, renders the matched page as `children`. Creates
 * the store here, inside the router, because the language comes from the URL.
 */
export function SiteLayout(props: SiteLayoutProps) {
  const store = createPortfolioStore();

  // Head tags in the page's language and theme: server-rendered, updated on navigation.
  useHead((): HeadTag[] => {
    const copy = store.copy();
    const themeColor: HeadTag = {
      tag: 'meta',
      props: { name: 'theme-color', content: THEME_COLOR[store.theme()] },
    };
    if (store.isNotFound()) {
      return [
        { tag: 'title', props: { children: copy.notFound.title } },
        { tag: 'meta', props: { name: 'robots', content: 'noindex' } },
        themeColor,
      ];
    }
    const url = (locale: Locale) => store.origin + store.localePath(locale);
    const image = store.origin + OG_IMAGE.path;
    const alternates = LOCALES.map((locale): HeadTag => ({
      tag: 'link',
      props: { rel: 'alternate', hreflang: locale, href: url(locale) },
      key: `hreflang:${locale}`,
    }));
    return [
      { tag: 'title', props: { children: copy.meta.title } },
      { tag: 'meta', props: { name: 'description', content: copy.meta.description } },
      {
        tag: 'meta',
        props: { name: 'robots', content: 'index, follow, max-image-preview:large' },
      },
      { tag: 'link', props: { rel: 'canonical', href: url(store.locale()) } },
      ...alternates,
      {
        tag: 'link',
        props: { rel: 'alternate', hreflang: 'x-default', href: url(INTERNATIONAL_LOCALE) },
        key: 'hreflang:x-default',
      },
      { tag: 'meta', props: { property: 'og:url', content: url(store.locale()) } },
      { tag: 'meta', props: { property: 'og:site_name', content: SITE_NAME } },
      { tag: 'meta', props: { property: 'og:title', content: copy.meta.ogTitle } },
      { tag: 'meta', props: { property: 'og:description', content: copy.meta.ogDescription } },
      { tag: 'meta', props: { property: 'og:locale', content: copy.meta.ogLocale } },
      ...LOCALES.filter((locale) => locale !== store.locale()).map((locale): HeadTag => ({
        tag: 'meta',
        props: { property: 'og:locale:alternate', content: UI_COPY[locale].meta.ogLocale },
        key: `og:locale:alternate:${locale}`,
      })),
      { tag: 'meta', props: { property: 'og:image', content: image } },
      { tag: 'meta', props: { property: 'og:image:width', content: String(OG_IMAGE.width) } },
      { tag: 'meta', props: { property: 'og:image:height', content: String(OG_IMAGE.height) } },
      { tag: 'meta', props: { property: 'og:image:alt', content: copy.meta.ogImageAlt } },
      { tag: 'meta', props: { name: 'twitter:card', content: 'summary_large_image' } },
      { tag: 'meta', props: { name: 'twitter:title', content: copy.meta.ogTitle } },
      { tag: 'meta', props: { name: 'twitter:description', content: copy.meta.ogDescription } },
      { tag: 'meta', props: { name: 'twitter:image', content: image } },
      { tag: 'meta', props: { name: 'twitter:image:alt', content: copy.meta.ogImageAlt } },
      {
        tag: 'script',
        props: {
          type: 'application/ld+json',
          children: jsonForScript(structuredData(store.origin, store.locale())),
        },
        key: 'structured-data',
      },
      themeColor,
    ];
  });

  return (
    <PortfolioContext value={store}>
      <SkipLink href="#main-content" label={store.copy().skipToContent} />

      <Header />
      <MenuOverlay />

      <main id="main-content" tabindex="-1">
        {props.children}
      </main>

      <Footer />
      <Lightbox />
    </PortfolioContext>
  );
}
