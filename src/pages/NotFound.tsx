import { Title } from "@solidjs/meta";
import { usePreferences } from "../i18n/preferences";
import { paths } from "../router";
import "./Pages.css";

export default function NotFound() {
  const { t } = usePreferences();
  return (
    <div class="page container not-found">
      <Title>{`404 — ${t().notFound.title}`}</Title>
      <span class="not-found__o" aria-hidden="true">
        O
      </span>
      <h1 class="t-display-md t-italic">{t().notFound.title}</h1>
      <p class="t-lead">{t().notFound.lead}</p>
      <a class="link-arrow" href={String(paths())}>
        {t().notFound.back}
      </a>
    </div>
  );
}
