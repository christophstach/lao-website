import { For } from 'solid-js';

import { LANGUAGE_NAMES } from '../content/ui-copy';
import { LOCALES } from '../shared/preferences';
import { usePortfolioStore } from '../store/portfolio-store';

interface LanguageSwitchProps {
  /** Extra pill modifier, e.g. `control-pill--inverse` inside the menu. */
  readonly variant?: string;
}

/**
 * One link per language to the same page in it (`/`, `/ca`, `/en`). Router links: no reload,
 * the page stays mounted and keeps its scroll position (`noscroll`). A click also stores the
 * choice, so `/` sends a returning visitor to their language (src/server/middleware.ts).
 * Each link is labelled by the language's own name, in that language.
 */
export function LanguageSwitch(props: LanguageSwitchProps) {
  const store = usePortfolioStore();
  return (
    <ul
      class={['control-pill', 'language-switch', props.variant]}
      aria-label={store.copy().a11y.language}
    >
      <For each={LOCALES}>
        {(locale) => (
          <li class="language-switch__item">
            <a
              class="language-switch__link"
              href={store.localePath(locale)}
              hreflang={locale}
              lang={locale}
              aria-current={store.locale() === locale && !store.isNotFound() ? 'page' : undefined}
              link
              noscroll
              onClick={() => store.rememberLocale(locale)}
            >
              <span aria-hidden="true">{locale.toUpperCase()}</span>
              <span class="visually-hidden">{LANGUAGE_NAMES[locale]}</span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
