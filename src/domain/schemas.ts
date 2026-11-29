import { Schema } from 'effect';

export const LocaleSchema = Schema.Literal('en', 'es');
export type Locale = typeof LocaleSchema.Type;

export const ThemeSchema = Schema.Literal('gallery', 'stage');
export type Theme = typeof ThemeSchema.Type;

export const DisciplineSchema = Schema.Literal('all', 'ballet', 'contemporary', 'visual', 'gallery');
export type Discipline = typeof DisciplineSchema.Type;

export const BilingualTextSchema = Schema.Struct({
  en: Schema.String,
  es: Schema.String,
});
export type BilingualText = typeof BilingualTextSchema.Type;

export const WorkItemSchema = Schema.Struct({
  id: Schema.String,
  index: Schema.String,
  discipline: Schema.Literal('ballet', 'contemporary', 'visual', 'gallery'),
  year: Schema.String,
  title: BilingualTextSchema,
  medium: BilingualTextSchema,
  description: BilingualTextSchema,
  image: Schema.String,
  portrait: Schema.Boolean,
});
export type WorkItem = typeof WorkItemSchema.Type;

export const ExhibitionItemSchema = Schema.Struct({
  id: Schema.String,
  year: Schema.String,
  title: BilingualTextSchema,
  role: BilingualTextSchema,
  venue: Schema.String,
});
export type ExhibitionItem = typeof ExhibitionItemSchema.Type;

export const InquiryInputSchema = Schema.Struct({
  name: Schema.String.pipe(Schema.trimmed(), Schema.minLength(2)),
  email: Schema.String.pipe(Schema.trimmed(), Schema.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)),
  category: Schema.Literal('performance', 'commission', 'gallery', 'press'),
  message: Schema.String.pipe(Schema.trimmed(), Schema.minLength(10)),
});
export type InquiryInput = typeof InquiryInputSchema.Type;

export const InquiryReceiptSchema = Schema.Struct({
  referenceId: Schema.String,
  receivedAt: Schema.String,
  category: InquiryInputSchema.fields.category,
});
export type InquiryReceipt = typeof InquiryReceiptSchema.Type;
