import { Data } from 'effect';

import type { InquiryField } from './schemas';

/** One or more form fields failed validation (checked in the browser before sending). */
export class InquiryValidationError extends Data.TaggedError('InquiryValidationError')<{
  readonly fields: ReadonlyArray<InquiryField>;
}> {}

/** The request never got a response (offline, DNS, CORS, aborted). */
export class InquiryNetworkError extends Data.TaggedError('InquiryNetworkError')<{
  readonly cause: unknown;
}> {}

/** The server answered, but not with a receipt. */
export class InquiryRejectedError extends Data.TaggedError('InquiryRejectedError')<{
  readonly status: number;
}> {}

export class InquiryTimeoutError extends Data.TaggedError('InquiryTimeoutError')<{}> {}

export type InquiryError =
  | InquiryValidationError
  | InquiryNetworkError
  | InquiryRejectedError
  | InquiryTimeoutError;

export class PreferenceStorageError extends Data.TaggedError('PreferenceStorageError')<{
  readonly key: string;
  readonly cause: unknown;
}> {}
