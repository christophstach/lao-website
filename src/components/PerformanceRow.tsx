import type { Performance } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import "./PerformanceRow.css";

type PerformanceRowProps = { performance: Performance; delay?: number };

export const PerformanceRow = (props: PerformanceRowProps) => {
  const { t, l } = usePreferences();
  return (
    <li class="perf-row" ref={reveal()} style={{ "--reveal-delay": `${props.delay ?? 0}ms` }}>
      <span class="perf-row__year t-micro">{props.performance.year}</span>
      <div class="perf-row__work">
        <h3 class="perf-row__title">{props.performance.title}</h3>
        <span class="t-small">
          {t().stage.by}: {props.performance.choreographer}
        </span>
      </div>
      <span class="perf-row__role">{l(props.performance.role)}</span>
      <span class="perf-row__venue t-small">
        {props.performance.company}
        <br />
        {props.performance.venue}
      </span>
      <span class={["perf-row__tag", `perf-row__tag--${props.performance.discipline}`]}>
        {t().stage.disciplines[props.performance.discipline]}
      </span>
    </li>
  );
};
