import { createEffect, createSignal, For, onSettled } from "solid-js";
import { useLocation } from "@solidjs/router";
import { profile } from "../content";
import { locales } from "../i18n/dictionary";
import { usePreferences } from "../i18n/preferences";
import { paths } from "../router";
import "./Header.css";

export const Header = () => {
  const { t, locale, setLocale, theme, toggleTheme } = usePreferences();
  const location = useLocation();
  const [open, setOpen] = createSignal(false);
  const [scrolled, setScrolled] = createSignal(false);

  const links = () => [
    { href: String(paths()), label: t().nav.home },
    { href: String(paths.stage), label: t().nav.stage },
    { href: String(paths.studio), label: t().nav.studio },
    { href: String(paths.about), label: t().nav.about },
    { href: String(paths.contact), label: t().nav.contact },
  ];

  // Close the mobile menu whenever the route changes.
  createEffect(
    () => location.pathname,
    () => {
      setOpen(false);
    },
    { defer: true },
  );

  createEffect(
    () => open(),
    (isOpen) => {
      document.documentElement.classList.toggle("is-menu-open", isOpen);
    },
  );

  onSettled(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  });

  return (
    <header
      class={[
        "site-header",
        {
          "is-scrolled": scrolled(),
          "is-open": open(),
          "is-over-hero": location.pathname === String(paths()) && !scrolled() && !open(),
        },
      ]}
    >
      <div class="site-header__inner">
        <a class="site-header__mark" href={String(paths())} aria-label={profile.nickname}>
          <span class="site-header__mark-la">La</span>
          <span class="site-header__mark-o">O</span>
        </a>

        <nav class="site-nav" aria-label={t().nav.primary} id="site-nav">
          <ul class="site-nav__list">
            <For each={links()}>
              {(link, i) => (
                <li class="site-nav__item" style={{ "--i": String(i()) }}>
                  <a class="site-nav__link" href={link.href}>
                    <span class="site-nav__index" aria-hidden="true">
                      0{i() + 1}
                    </span>
                    {link.label}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>

        <div class="site-header__tools">
          <fieldset class="lang-switch">
            <legend class="visually-hidden">{t().language}</legend>
            <For each={locales}>
              {(code, i) => (
                <>
                  {i() > 0 ? <span aria-hidden="true">/</span> : null}
                  <button
                    type="button"
                    class={["lang-switch__btn", { "is-active": locale() === code }]}
                    aria-pressed={locale() === code ? "true" : "false"}
                    onClick={() => setLocale(code)}
                  >
                    {code.toUpperCase()}
                  </button>
                </>
              )}
            </For>
          </fieldset>
          <button
            type="button"
            class="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme() === "dark" ? t().theme.toLight : t().theme.toDark}
            title={theme() === "dark" ? t().theme.toLight : t().theme.toDark}
          >
            <span class="theme-toggle__dot" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="menu-toggle"
            aria-expanded={open() ? "true" : "false"}
            aria-controls="site-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open() ? t().nav.close : t().nav.menu}
          </button>
        </div>
      </div>
    </header>
  );
};
