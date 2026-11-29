import { Data } from 'effect';

export class InquiryValidationError extends Data.TaggedError('InquiryValidationError')<{
  readonly field: string;
  readonly reason: string;
}> {}

export class PortfolioItemNotFoundError extends Data.TaggedError('PortfolioItemNotFoundError')<{
  readonly id: string;
}> {}

export class PreferenceStorageError extends Data.TaggedError('PreferenceStorageError')<{
  readonly key: string;
  readonly cause: unknown;
}> {}
