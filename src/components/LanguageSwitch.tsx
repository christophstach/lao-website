import { usePortfolioStore } from '../runtime/state';

interface LanguageSwitchProps {
  /** Extra pill modifier, e.g. `control-pill--inverse` inside the menu. */
  readonly variant?: string;
}

/**
 * Link to the same page in the other language (`/` ↔ `/es`). A router link: no reload,
 * the page stays mounted and keeps its scroll position (`noscroll`). The click also stores
 * the choice, so `/` sends a returning visitor to their language (src/server/middleware.ts).
 */
export function LanguageSwitch(props: LanguageSwitchProps) {
  const store = usePortfolioStore();
  return (
    <a
      class={['control-pill', props.variant]}
      href={store.localePath(store.alternateLocale())}
      hreflang={store.alternateLocale()}
      link
      noscroll
      onClick={() => store.rememberLocale(store.alternateLocale())}
    >
      <span class={{ 'is-active': store.locale() === 'en' }}>EN</span>
      <span aria-hidden="true">/</span>
      <span class={{ 'is-active': store.locale() === 'es' }}>ES</span>
      <span class="visually-hidden" lang={store.alternateLocale()}>
        {' '}
        — {store.copy().a11y.switchLanguage}
      </span>
    </a>
  );
}
