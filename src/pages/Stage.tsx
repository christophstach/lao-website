import { createMemo, createSignal, For } from "solid-js";
import { Title } from "@solidjs/meta";
import { PerformanceRow } from "../components/PerformanceRow";
import { SectionHead } from "../components/SectionHead";
import { fullName, performances, press, training } from "../content";
import type { Discipline } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import "./Pages.css";

type Filter = "all" | Discipline;
const filters: ReadonlyArray<Filter> = ["all", "ballet", "contemporary", "performance"];

export default function Stage() {
  const { t, l } = usePreferences();
  const [filter, setFilter] = createSignal<Filter>("all");

  const visible = createMemo(() =>
    filter() === "all" ? performances : performances.filter((p) => p.discipline === filter()),
  );

  const label = (f: Filter) => (f === "all" ? t().stage.filterAll : t().stage.disciplines[f]);

  return (
    <div class="page">
      <Title>{`${t().stage.title} — ${fullName}`}</Title>
      <section class="container page-hero">
        <SectionHead as="h1" index="01" label={fullName} title={t().stage.title} />
        <p class="t-lead" ref={reveal(100)}>
          {t().stage.lead}
        </p>
      </section>

      <section class="container section section--tight">
        <fieldset class="chips" ref={reveal()}>
          <legend class="visually-hidden">{t().stage.title}</legend>
          <For each={filters}>
            {(f) => (
              <button
                type="button"
                class={["chip", { "is-active": filter() === f }]}
                aria-pressed={filter() === f ? "true" : "false"}
                onClick={() => setFilter(f)}
              >
                {label(f)}
              </button>
            )}
          </For>
        </fieldset>
        <ol class="performance-list" aria-live="polite">
          <For each={visible()}>
            {(p, i) => <PerformanceRow performance={p} delay={i() * 60} />}
          </For>
        </ol>
      </section>

      <section class="container section split">
        <div>
          <SectionHead
            index="02"
            label={fullName}
            title={<span class="t-italic">{t().stage.training}</span>}
          />
          <ul class="timeline">
            <For each={training}>
              {(item, i) => (
                <li
                  class="timeline__item"
                  ref={reveal()}
                  style={{ "--reveal-delay": `${i() * 80}ms` }}
                >
                  <span class="t-micro">{item.period}</span>
                  <span class="t-title">{l(item.title)}</span>
                  <span class="t-small">{item.place}</span>
                </li>
              )}
            </For>
          </ul>
        </div>
        <div>
          <SectionHead
            index="03"
            label={fullName}
            title={<span class="t-italic">{t().stage.press}</span>}
          />
          <div class="stack quotes">
            <For each={press}>
              {(item, i) => (
                <figure class="quote" ref={reveal()} style={{ "--reveal-delay": `${i() * 120}ms` }}>
                  <blockquote>“{l(item.quote)}”</blockquote>
                  <figcaption class="t-micro">— {item.source}</figcaption>
                </figure>
              )}
            </For>
          </div>
        </div>
      </section>
    </div>
  );
}
