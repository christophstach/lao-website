import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';

import { IMAGE_SIZES, imageSources } from '../content/images';
import type { ImageSlot } from '../content/images';

interface PhotoProps {
  readonly src: string;
  readonly alt: string;
  /** Where the photo is laid out, for `sizes` (content/images.ts). */
  readonly slot: ImageSlot;
  readonly class?: string;
  readonly width?: string;
  readonly height?: string;
  /** The hero (the Largest Contentful Paint) loads eagerly at high priority; the rest lazily. */
  readonly priority?: boolean;
  readonly style?: JSX.CSSProperties;
}

/**
 * A photo from public/images as `<picture>`: AVIF where supported, else JPEG, each phone-sized or
 * full-size by `sizes`. `<picture>` is `display: contents` (reset.css), so styles written for the
 * `<img>` (and its parent) apply unchanged.
 */
export function Photo(props: PhotoProps) {
  const sources = () => imageSources(props.src);
  const img = () => (
    <img
      class={props.class}
      src={props.src}
      srcset={sources()?.jpeg}
      sizes={sources() ? IMAGE_SIZES[props.slot] : undefined}
      alt={props.alt}
      width={props.width}
      height={props.height}
      loading={props.priority ? undefined : 'lazy'}
      decoding={props.priority ? undefined : 'async'}
      fetchpriority={props.priority ? 'high' : undefined}
      style={props.style}
    />
  );
  return (
    <Show when={sources()} fallback={img()}>
      {(set) => (
        <picture>
          <source type="image/avif" srcset={set().avif} sizes={IMAGE_SIZES[props.slot]} />
          {img()}
        </picture>
      )}
    </Show>
  );
}
