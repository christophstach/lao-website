import type { InquiryCategory } from '../../shared/schemas';

export interface UiCopy {
  /** Document head: `<title>`, meta description and Open Graph text. */
  readonly meta: {
    readonly title: string;
    readonly description: string;
    readonly ogTitle: string;
    readonly ogDescription: string;
    /** Open Graph locale, e.g. `en_US`. */
    readonly ogLocale: string;
    /** Alt text of the link-preview image (`og:image:alt`, `twitter:image:alt`). */
    readonly ogImageAlt: string;
    /** María's professions, for the structured data (schema.org `Person.jobTitle`). */
    readonly jobTitles: ReadonlyArray<string>;
  };
  readonly skipToContent: string;
  readonly menuLabel: string;
  readonly closeLabel: string;
  readonly a11y: {
    readonly home: string;
    readonly primaryNav: string;
    readonly siteNav: string;
    /** Label of the language links group. */
    readonly language: string;
    readonly switchTheme: string;
    readonly filterWorks: string;
    readonly inspect: string;
    readonly lightbox: string;
  };
  readonly lightbox: { readonly prev: string; readonly next: string };
  readonly footer: { readonly tagline: string; readonly top: string };
  /** Shown in production when rendering fails (HTTP 500; components/AppErrorBoundary.tsx). */
  readonly renderError: string;
  /** The page for any path that is not a language page (HTTP 404). */
  readonly notFound: {
    readonly title: string;
    readonly heading: string;
    readonly text: string;
    readonly home: string;
  };
  readonly nav: ReadonlyArray<{
    readonly index: string;
    readonly id: string;
    readonly label: string;
  }>;
  readonly hero: {
    readonly eyebrow: string;
    readonly subtitle: string;
    readonly links: ReadonlyArray<{ readonly href: string; readonly label: string }>;
    readonly plateCaption: string;
  };
  readonly sections: {
    readonly movement: { readonly index: string; readonly title: string; readonly intro: string };
    readonly studio: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly quote: string;
      readonly body: string;
      readonly cta: string;
    };
    readonly gallery: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly body: string;
    };
    readonly about: {
      readonly index: string;
      readonly title: string;
      readonly quote: string;
      readonly bio: string;
      readonly practices: ReadonlyArray<{
        readonly label: string;
        readonly title: string;
        readonly text: string;
      }>;
    };
    readonly contact: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly directLabel: string;
      readonly nameLabel: string;
      readonly emailLabel: string;
      readonly categoryLabel: string;
      readonly messageLabel: string;
      readonly submitLabel: string;
      readonly sendingLabel: string;
      readonly honeypotLabel: string;
      readonly categories: Readonly<Record<InquiryCategory, string>>;
      readonly success: (referenceId: string) => string;
      readonly errors: {
        readonly name: string;
        readonly email: string;
        readonly message: string;
        readonly network: string;
        readonly timeout: string;
        readonly rejected: string;
        readonly rateLimited: string;
      };
    };
  };
  readonly filters: Readonly<
    Record<'all' | 'ballet' | 'contemporary' | 'visual' | 'gallery', string>
  >;
}
