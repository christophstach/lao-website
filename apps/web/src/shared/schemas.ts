import { Schema } from 'effect';

export const LocaleSchema = Schema.Literals(['es', 'ca', 'en']);
export type Locale = typeof LocaleSchema.Type;

export const ThemeSchema = Schema.Literals(['gallery', 'stage']);
export type Theme = typeof ThemeSchema.Type;

export const WorkDisciplineSchema = Schema.Literals([
  'ballet',
  'contemporary',
  'visual',
  'gallery',
]);
export type WorkDiscipline = typeof WorkDisciplineSchema.Type;

export const DisciplineSchema = Schema.Literals([
  'all',
  'ballet',
  'contemporary',
  'visual',
  'gallery',
]);
export type Discipline = typeof DisciplineSchema.Type;

/** A text in every site language: a missing translation fails decoding at startup. */
export const LocalizedTextSchema = Schema.Struct({
  es: Schema.NonEmptyString,
  ca: Schema.NonEmptyString,
  en: Schema.NonEmptyString,
});
export type LocalizedText = typeof LocalizedTextSchema.Type;

export const WorkItemSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  index: Schema.NonEmptyString,
  discipline: WorkDisciplineSchema,
  year: Schema.NonEmptyString,
  title: LocalizedTextSchema,
  medium: LocalizedTextSchema,
  description: LocalizedTextSchema,
  image: Schema.NonEmptyString.check(Schema.isStartingWith('/')),
  alt: LocalizedTextSchema,
  portrait: Schema.Boolean,
});
export type WorkItem = typeof WorkItemSchema.Type;

export const ExhibitionItemSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  year: Schema.NonEmptyString,
  title: LocalizedTextSchema,
  role: LocalizedTextSchema,
  venue: Schema.NonEmptyString,
});
export type ExhibitionItem = typeof ExhibitionItemSchema.Type;

/* ---------- Inquiry (shared by the browser and the Cloudflare Worker) ---------- */

export const InquiryCategorySchema = Schema.Literals([
  'performance',
  'commission',
  'gallery',
  'press',
]);
export type InquiryCategory = typeof InquiryCategorySchema.Type;

/**
 * The form fields. Text fields decode with `Schema.Trim`: surrounding whitespace is removed
 * first, then the checks run on the trimmed text — the same on the browser and the Worker.
 */
export const inquiryFields = {
  name: Schema.Trim.check(Schema.isMinLength(2), Schema.isMaxLength(120)),
  email: Schema.Trim.check(
    Schema.isMaxLength(254),
    Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u),
  ),
  category: InquiryCategorySchema,
  message: Schema.Trim.check(Schema.isMinLength(10), Schema.isMaxLength(5000)),
} as const;

export const InquiryInputSchema = Schema.Struct(inquiryFields);
export type InquiryInput = typeof InquiryInputSchema.Type;
/** The text fields the form can flag (the category is a select and cannot be invalid). */
export type InquiryField = Exclude<keyof typeof inquiryFields, 'category'>;

/** What the browser POSTs: the inquiry plus a honeypot field bots tend to fill. */
export const InquiryRequestSchema = Schema.Struct({
  ...inquiryFields,
  website: Schema.optionalKey(Schema.String),
});
export type InquiryRequest = typeof InquiryRequestSchema.Type;

export const InquiryReceiptSchema = Schema.Struct({
  referenceId: Schema.NonEmptyString,
  /** ISO 8601 on the wire, a `DateTime.Utc` once decoded. */
  receivedAt: Schema.DateTimeUtcFromString,
  category: InquiryCategorySchema,
});
export type InquiryReceipt = typeof InquiryReceiptSchema.Type;

/**
 * What the `submitInquiry` server function returns, in its encoded (wire) form. The Worker encodes
 * it with this schema; the client decodes it, never trusts it.
 */
export const InquiryFailureCodeSchema = Schema.Literals(['invalid', 'rate_limited', 'unavailable']);
export type InquiryFailureCode = typeof InquiryFailureCodeSchema.Type;

export const InquiryResultSchema = Schema.Union([
  Schema.Struct({ ok: Schema.Literal(true), receipt: InquiryReceiptSchema }),
  Schema.Struct({ ok: Schema.Literal(false), error: InquiryFailureCodeSchema }),
]);
export type InquiryResult = typeof InquiryResultSchema.Type;
export type InquiryResultEncoded = typeof InquiryResultSchema.Encoded;
