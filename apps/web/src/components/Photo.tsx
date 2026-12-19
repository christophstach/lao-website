import { Picture } from '@lao/ui';
import type { JSX } from '@solidjs/web';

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
 * A photo from public/images rendered through `@lao/ui`'s `<Picture>` primitive with the site's
 * responsive AVIF/JPEG sources and layout slot `sizes`.
 */
export function Photo(props: PhotoProps) {
  const sources = () => imageSources(props.src);
  return (
    <Picture
      src={props.src}
      alt={props.alt}
      avifSrcSet={sources()?.avif}
      jpegSrcSet={sources()?.jpeg}
      sizes={sources() ? IMAGE_SIZES[props.slot] : undefined}
      class={props.class}
      width={props.width}
      height={props.height}
      priority={props.priority}
      style={props.style}
    />
  );
}
