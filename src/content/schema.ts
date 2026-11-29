import { Schema } from "effect";

/** A string available in every supported locale. */
export const Localized = Schema.Struct({
  en: Schema.NonEmptyString,
  es: Schema.NonEmptyString,
});
export type Localized = typeof Localized.Type;

export const Year = Schema.Int.check(Schema.isBetween({ minimum: 1990, maximum: 2100 }));

export const Discipline = Schema.Literals(["ballet", "contemporary", "performance"]);
export type Discipline = typeof Discipline.Type;

export const Performance = Schema.Struct({
  year: Year,
  title: Schema.NonEmptyString,
  choreographer: Schema.NonEmptyString,
  company: Schema.NonEmptyString,
  venue: Schema.NonEmptyString,
  role: Localized,
  discipline: Discipline,
});
export type Performance = typeof Performance.Type;

export const ArtStyle = Schema.Literals(["gesture", "orbit", "field", "pointe"]);
export type ArtStyle = typeof ArtStyle.Type;

export const Artwork = Schema.Struct({
  slug: Schema.NonEmptyString.check(Schema.isPattern(/^[a-z0-9-]+$/)),
  title: Localized,
  year: Year,
  series: Schema.NonEmptyString,
  medium: Localized,
  dimensions: Schema.NonEmptyString,
  /** Optional path to a real image in /public. Falls back to generative artwork. */
  image: Schema.optionalKey(Schema.NonEmptyString),
  /** Seed + style drive the generative placeholder artwork. */
  seed: Schema.Int,
  style: ArtStyle,
  available: Schema.Boolean,
});
export type Artwork = typeof Artwork.Type;

export const Exhibition = Schema.Struct({
  period: Schema.NonEmptyString,
  title: Localized,
  note: Localized,
});
export type Exhibition = typeof Exhibition.Type;

export const Milestone = Schema.Struct({
  period: Schema.NonEmptyString,
  title: Localized,
  place: Schema.NonEmptyString,
});
export type Milestone = typeof Milestone.Type;

export const Press = Schema.Struct({
  quote: Localized,
  source: Schema.NonEmptyString,
});
export type Press = typeof Press.Type;

export const Profile = Schema.Struct({
  firstName: Schema.NonEmptyString,
  particle: Schema.NonEmptyString,
  lastName: Schema.NonEmptyString,
  nickname: Schema.NonEmptyString,
  roles: Schema.Array(Localized).check(Schema.isMinLength(1)),
  base: Localized,
  email: Schema.NonEmptyString.check(Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)),
  instagram: Schema.NonEmptyString,
  statement: Localized,
  bio: Schema.Array(Localized),
  gallery: Schema.Struct({
    name: Schema.NonEmptyString,
    city: Schema.NonEmptyString,
    role: Localized,
    description: Localized,
  }),
});
export type Profile = typeof Profile.Type;

export const SiteContent = Schema.Struct({
  profile: Profile,
  performances: Schema.Array(Performance),
  artworks: Schema.Array(Artwork),
  exhibitions: Schema.Array(Exhibition),
  training: Schema.Array(Milestone),
  press: Schema.Array(Press),
});
export type SiteContent = typeof SiteContent.Type;
