import type { Artwork as ArtworkData } from "../content";
import { usePreferences } from "../i18n/preferences";
import { reveal } from "../lib/reveal";
import { Artwork } from "./Artwork";
import "./ArtworkCard.css";

type ArtworkCardProps = {
  artwork: ArtworkData;
  delay?: number;
  href?: string;
  onOpen?: (slug: string) => void;
};

export const ArtworkCard = (props: ArtworkCardProps) => {
  const { t, l } = usePreferences();

  const body = () => (
    <>
      <div class="artwork-card__frame">
        <Artwork
          style={props.artwork.style}
          seed={props.artwork.seed}
          image={props.artwork.image}
          label={`${l(props.artwork.title)}, ${props.artwork.year}`}
        />
      </div>
      <div class="artwork-card__caption">
        <h3 class="artwork-card__title">{l(props.artwork.title)}</h3>
        <span class="t-micro">{props.artwork.year}</span>
        <span class="artwork-card__medium t-small">
          {l(props.artwork.medium)} · {props.artwork.dimensions}
        </span>
        <span class={["artwork-card__status", { "is-available": props.artwork.available }]}>
          {props.artwork.available ? t().studio.available : t().studio.sold}
        </span>
      </div>
    </>
  );

  return (
    <article
      class="artwork-card"
      id={props.artwork.slug}
      ref={reveal()}
      style={{ "--reveal-delay": `${props.delay ?? 0}ms` }}
    >
      {props.onOpen ? (
        <button
          type="button"
          class="artwork-card__hit"
          onClick={() => props.onOpen?.(props.artwork.slug)}
          aria-label={`${t().studio.view}: ${l(props.artwork.title)}`}
        >
          {body()}
        </button>
      ) : (
        <a class="artwork-card__hit" href={props.href ?? "#"}>
          {body()}
        </a>
      )}
    </article>
  );
};
