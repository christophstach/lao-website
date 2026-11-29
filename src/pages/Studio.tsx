import { createSignal, For, onSettled } from "solid-js";
import { Title } from "@solidjs/meta";
import { ArtworkCard } from "../components/ArtworkCard";
import { Lightbox } from "../components/Lightbox";
import { SectionHead } from "../components/SectionHead";
import { artworks, findArtwork, fullName } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import "./Pages.css";

export default function Studio() {
  const { t } = usePreferences();
  const [open, setOpen] = createSignal<string | undefined>(undefined);

  // Deep link: /studio#slug opens that work.
  onSettled(() => {
    const slug = decodeURIComponent(window.location.hash.slice(1));
    if (slug && findArtwork(slug)) setOpen(slug);
  });

  const change = (slug: string | undefined) => {
    setOpen(slug);
    history.replaceState(history.state, "", slug ? `#${slug}` : window.location.pathname);
  };

  return (
    <div class="page">
      <Title>{`${t().studio.title} — ${fullName}`}</Title>
      <section class="container page-hero">
        <SectionHead as="h1" index="02" label={fullName} title={t().studio.title} />
        <p class="t-lead" ref={reveal(100)}>
          {t().studio.lead}
        </p>
      </section>

      <section class="container section section--tight">
        <div class="works-grid">
          <For each={artworks}>
            {(work, i) => <ArtworkCard artwork={work} delay={(i() % 3) * 100} onOpen={change} />}
          </For>
        </div>
      </section>

      <Lightbox works={artworks} slug={open()} onChange={change} />
    </div>
  );
}
