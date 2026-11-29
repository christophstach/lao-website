import { For } from "solid-js";
import { Title } from "@solidjs/meta";
import { Artwork } from "../components/Artwork";
import { SectionHead } from "../components/SectionHead";
import { exhibitions, fullName, profile } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import { paths } from "../router";
import "./Pages.css";

export default function About() {
  const { t, l } = usePreferences();

  return (
    <div class="page">
      <Title>{`${t().about.title} — ${fullName}`}</Title>

      <section class="container page-hero">
        <SectionHead as="h1" index="03" label={fullName} title={t().about.title} />
        <p class="t-lead" ref={reveal(100)}>
          {t().about.lead}
        </p>
      </section>

      <section class="container section section--tight about-intro">
        <figure class="about-portrait" ref={reveal()}>
          {/* Replace with a portrait: <img src="/images/portrait.jpg" alt=... /> */}
          <Artwork style="pointe" seed={1993} label={t().about.portrait} />
          <figcaption class="about-portrait__caption t-micro">{t().studio.placeholder}</figcaption>
        </figure>
        <div class="stack" style={{ "--stack-gap": "var(--sys-space-stack-lg)" }}>
          <span class="t-micro" ref={reveal()}>
            {t().about.statement}
          </span>
          <p class="big-statement" ref={reveal(120)}>
            “{l(profile.statement)}”
          </p>
        </div>
      </section>

      <section class="container section split">
        <SectionHead
          index="04"
          label={fullName}
          title={<span class="t-italic">{t().about.biography}</span>}
        />
        <div class="about-bio t-body">
          <For each={profile.bio}>
            {(paragraph, i) => (
              <p ref={reveal()} style={{ "--reveal-delay": `${i() * 100}ms` }}>
                {l(paragraph)}
              </p>
            )}
          </For>
        </div>
      </section>

      <section class="gallery-panel" id="gallery">
        <div class="container split">
          <div class="stack" style={{ "--stack-gap": "var(--sys-space-stack-md)" }}>
            <SectionHead
              index="05"
              label={t().about.gallery}
              title={
                <>
                  <span class="t-italic">{profile.gallery.name}</span>
                </>
              }
            />
            <p class="t-label" ref={reveal()}>
              {l(profile.gallery.role)} · {profile.gallery.city}
            </p>
            <p class="t-lead" ref={reveal(100)}>
              {l(profile.gallery.description)}
            </p>
          </div>
          <div>
            <span class="t-micro">{t().about.exhibitions}</span>
            <ul class="timeline">
              <For each={exhibitions}>
                {(item, i) => (
                  <li
                    class="timeline__item"
                    ref={reveal()}
                    style={{ "--reveal-delay": `${i() * 80}ms` }}
                  >
                    <span class="t-micro">{item.period}</span>
                    <span class="t-title">{l(item.title)}</span>
                    <span class="t-small">{l(item.note)}</span>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </div>
      </section>

      <section class="container section">
        <a class="link-arrow" href={String(paths.contact)}>
          {t().home.contactLink}
        </a>
      </section>
    </div>
  );
}
