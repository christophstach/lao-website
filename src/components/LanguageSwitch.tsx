import { useNavigate } from '@solidjs/router';
import { For } from 'solid-js';

import { LANGUAGE_NAMES } from '../content/ui-copy';
import { LOCALES } from '../shared/preferences';
import type { Locale } from '../shared/schemas';
import { usePortfolioStore } from '../store/portfolio-store';
import { canAnimateViewTransition, withViewTransition } from './view-transition';

/**
 * Resolves once the page shows `locale` (`<html lang>` follows the store), or after 1s. Polls
 * with timers: animation frames don't run while a view transition holds rendering.
 */
const untilLocale = (locale: Locale): Promise<void> =>
  new Promise((resolve) => {
    const started = performance.now();
    const check = () => {
      if (document.documentElement.lang === locale || performance.now() - started > 1000) {
        resolve();
      } else {
        setTimeout(check, 10);
      }
    };
    check();
  });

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
  const navigate = useNavigate();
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
              onClick={(e) => {
                store.rememberLocale(locale);
                const plainClick = !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
                if (store.locale() === locale || !plainClick || !canAnimateViewTransition()) {
                  return;
                }
                // Navigate inside a view transition so the text cross-fades into the new language.
                e.preventDefault();
                withViewTransition('language', () => {
                  navigate(store.localePath(locale), { scroll: false });
                  return untilLocale(locale);
                });
              }}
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
