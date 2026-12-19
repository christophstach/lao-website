import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';

export interface PictureProps {
  readonly src: string;
  readonly alt: string;
  readonly avifSrcSet?: string | undefined;
  readonly jpegSrcSet?: string | undefined;
  readonly sizes?: string | undefined;
  readonly class?: string | undefined;
  readonly width?: string | undefined;
  readonly height?: string | undefined;
  readonly priority?: boolean | undefined;
  readonly style?: JSX.CSSProperties | undefined;
}

/**
 * Responsive `<picture>` primitive: AVIF source when available, falling back to JPEG.
 * `<picture>` uses `display: contents` (reset.css), so layout styles target the `<img>`.
 */
export function Picture(props: PictureProps) {
  const img = () => (
    <img
      class={props.class}
      src={props.src}
      srcset={props.jpegSrcSet}
      sizes={props.sizes}
      alt={props.alt}
      width={props.width}
      height={props.height}
      loading={props.priority === true ? undefined : 'lazy'}
      decoding={props.priority === true ? undefined : 'async'}
      fetchpriority={props.priority === true ? 'high' : undefined}
      style={props.style}
    />
  );

  return (
    <Show when={props.avifSrcSet} fallback={img()}>
      {(avif) => (
        <picture>
          <source type="image/avif" srcset={avif()} sizes={props.sizes} />
          {img()}
        </picture>
      )}
    </Show>
  );
}
