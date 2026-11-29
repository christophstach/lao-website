import { For } from "solid-js";
import { Title } from "@solidjs/meta";
import { Artwork } from "../components/Artwork";
import { ArtworkCard } from "../components/ArtworkCard";
import { PerformanceRow } from "../components/PerformanceRow";
import { SectionHead } from "../components/SectionHead";
import { artworks, fullName, performances, profile } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import { paths } from "../router";
import "./Home.css";

export default function Home() {
  const { t, l } = usePreferences();
  const marquee = () => [
    t().stage.disciplines.ballet,
    t().stage.disciplines.contemporary,
    t().nav.studio,
    t().about.gallery,
  ];

  return (
    <div class="page home">
      <Title>{`${fullName} — ${profile.nickname}`}</Title>

      {/* ---------- Hero ---------- */}
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero__plate" aria-hidden="true">
          <Artwork style="gesture" seed={2026} tone="ink" label="" class="hero__art" />
          <span class="hero__plate-caption t-micro">Port de bras — 2026</span>
        </div>

        <h1 class="hero__title" id="hero-title">
          <span class="hero__line hero__line--first">{profile.firstName}</span>
          <span class="hero__line hero__line--particle">{profile.particle}</span>
          <span class="hero__line hero__line--last">
            {profile.lastName}
            <span class="visually-hidden"> — {profile.nickname}</span>
          </span>
        </h1>

        <div class="hero__meta">
          <p class="t-label">{t().home.eyebrow}</p>
          <ul class="hero__roles">
            <For each={profile.roles}>{(role) => <li>{l(role)}</li>}</For>
          </ul>
        </div>

        <nav class="hero__links" aria-label={t().home.selected}>
          <a class="link-arrow" href={String(paths.stage)}>
            {t().home.stageLink}
          </a>
          <a class="link-arrow" href={String(paths.studio)}>
            {t().home.studioLink}
          </a>
          <a class="link-arrow" href={String(paths.contact)}>
            {t().home.contactLink}
          </a>
        </nav>
      </section>

      {/* ---------- Marquee ---------- */}
      <div class="marquee" aria-hidden="true">
        <div class="marquee__track">
          <For each={[0, 1]}>
            {() => (
              <span class="marquee__group">
                <For each={marquee()}>
                  {(word) => (
                    <>
                      <span class="marquee__word">{word}</span>
                      <span class="marquee__sep">O</span>
                    </>
                  )}
                </For>
              </span>
            )}
          </For>
        </div>
      </div>

      {/* ---------- Statement ---------- */}
      <section class="container section statement">
        <p class="t-micro" ref={reveal()}>
          {t().home.intro}
        </p>
        <blockquote class="statement__quote" ref={reveal(120)}>
          <p>“{l(profile.statement)}”</p>
        </blockquote>
        <a class="link-arrow" href={String(paths.about)} ref={reveal(240)}>
          {t().nav.about}
        </a>
      </section>

      {/* ---------- Stage ---------- */}
      <section class="container section">
        <SectionHead
          index="01"
          label={t().nav.stage}
          title={<span class="t-italic">{t().home.recentStage}</span>}
          link={{ href: String(paths.stage), label: t().home.allStage }}
        />
        <ol class="performance-list">
          <For each={performances.slice(0, 4)}>
            {(performance, i) => <PerformanceRow performance={performance} delay={i() * 80} />}
          </For>
        </ol>
      </section>

      {/* ---------- Studio ---------- */}
      <section class="container section">
        <SectionHead
          index="02"
          label={t().nav.studio}
          title={<span class="t-italic">{t().home.recentStudio}</span>}
          link={{ href: String(paths.studio), label: t().home.allStudio }}
        />
        <div class="home__works">
          <For each={artworks.slice(0, 3)}>
            {(work, i) => (
              <ArtworkCard
                artwork={work}
                delay={i() * 120}
                href={`${String(paths.studio)}#${work.slug}`}
              />
            )}
          </For>
        </div>
      </section>

      {/* ---------- Gallery ---------- */}
      <section class="home-gallery">
        <div class="container home-gallery__inner">
          <div class="home-gallery__art" ref={reveal()}>
            <Artwork style="field" seed={91} label={l(profile.gallery.role)} />
          </div>
          <div class="stack home-gallery__copy" ref={reveal(150)}>
            <span class="t-micro">03 — {t().home.galleryTitle}</span>
            <h2 class="t-display-md">
              <span class="t-italic">{profile.gallery.name}</span>, {profile.gallery.city}
            </h2>
            <p class="t-label t-accent">{l(profile.gallery.role)}</p>
            <p class="t-lead">{l(profile.gallery.description)}</p>
            <a class="link-arrow" href={`${String(paths.about)}#gallery`}>
              {t().about.exhibitions}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
