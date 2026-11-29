import { fullName, profile } from "../content";
import { usePreferences } from "../i18n/preferences";
import { paths } from "../router";
import "./Footer.css";

export const Footer = () => {
  const { t, l } = usePreferences();
  const year = new Date().getFullYear();

  return (
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <a class="site-footer__wordmark" href={String(paths())} aria-label={profile.nickname}>
          La <span>O</span>
        </a>
        <div class="site-footer__cols">
          <div class="stack">
            <span class="t-micro">{t().nav.contact}</span>
            <a class="link-underline" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <a
              class="link-underline"
              href={`https://instagram.com/${profile.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram @{profile.instagram}
            </a>
          </div>
          <div class="stack">
            <span class="t-micro">{fullName}</span>
            <span>{profile.roles.map((r) => l(r)).join(" · ")}</span>
            <span>{l(profile.base)}</span>
          </div>
        </div>
        <div class="site-footer__bottom">
          <span>
            © {year} {fullName.toUpperCase()} — {t().footer.rights}
          </span>
          <a class="link-arrow site-footer__top" href="#main" noscroll>
            {t().footer.top}
          </a>
        </div>
      </div>
    </footer>
  );
};
