/**
 * Responsive images. Every photo in public/images comes in four files: the original JPEG, a
 * phone-sized copy `<name>-680.jpg` (680px wide: a full-width image on a 412px phone at 1.75x
 * needs about 650px), and AVIF versions of both (`<name>.avif`, `<name>-680.avif`; about half the
 * bytes). `components/Photo.tsx` offers them through `<picture>`: browsers with AVIF take it,
 * others the JPEG, and `sizes` lets phones skip the large file.
 * New photos: add the three copies (JPEG progressive q80, AVIF q60) and the original's width here.
 */
const PHONE_WIDTH = 680;

/** Width in pixels of each original. */
const IMAGE_WIDTHS: Readonly<Record<string, number>> = {
  '/images/hero-movement.jpg': 928,
  '/images/stage-study.jpg': 1200,
  '/images/studio-canvas.jpg': 928,
  '/images/gallery-space.jpg': 1376,
};

export interface ImageSources {
  readonly avif: string;
  readonly jpeg: string;
}

/** The `srcset`s (AVIF and JPEG) for a photo in public/images, or undefined if it has no copies. */
export const imageSources = (src: string): ImageSources | undefined => {
  const width = IMAGE_WIDTHS[src];
  if (width === undefined) return undefined;
  const base = src.replace(/\.jpg$/u, '');
  const set = (ext: string) =>
    `${base}-${PHONE_WIDTH}.${ext} ${PHONE_WIDTH}w, ${base}.${ext} ${width}w`;
  return { avif: set('avif'), jpeg: set('jpg') };
};

/**
 * `sizes` for each layout slot, from the CSS (900px is the one-column breakpoint; below it an
 * image spans the container: the viewport minus the 1.25rem gutters).
 */
export const IMAGE_SIZES = {
  /** Hero plate: the narrow (0.75fr) column. */
  hero: '(max-width: 900px) calc(100vw - 2.5rem), 36vw',
  /** Work cards: one column on phones, then about two or three per row. */
  card: '(max-width: 700px) calc(100vw - 2.5rem), (max-width: 1100px) 50vw, 33vw',
  /** Studio and gallery features: the wide (1.15fr) column. */
  feature: '(max-width: 900px) calc(100vw - 2.5rem), 55vw',
};

export type ImageSlot = keyof typeof IMAGE_SIZES;
