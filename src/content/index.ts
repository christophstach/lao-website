import { Schema } from "effect";
import { rawContent } from "./data";
import { SiteContent } from "./schema";

/**
 * Decoded, type-safe site content. Decoding throws a descriptive
 * `SchemaError` at startup if `data.ts` drifts from the schema.
 */
export const content: SiteContent = Schema.decodeUnknownSync(SiteContent)(rawContent);

export const { profile, performances, artworks, exhibitions, training, press } = content;

export const fullName = `${profile.firstName} ${profile.particle} ${profile.lastName}`;

export const findArtwork = (slug: string) => artworks.find((a) => a.slug === slug);

export * from "./schema";
