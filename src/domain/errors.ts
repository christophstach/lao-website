import { Data } from 'effect';

import type { InquiryFailureCode, InquiryField } from './schemas';

/** One or more form fields failed validation (checked in the browser before sending). */
export class InquiryValidationError extends Data.TaggedError('InquiryValidationError')<{
  readonly fields: ReadonlyArray<InquiryField>;
}> {}

/** The request never got a response (offline, DNS, CORS, aborted). */
export class InquiryNetworkError extends Data.TaggedError('InquiryNetworkError')<{
  readonly cause: unknown;
}> {}

/**
 * The server answered, but not with a receipt: one of its failure codes, or `malformed` when
 * the answer did not match `InquiryResultSchema`.
 */
export class InquiryRejectedError extends Data.TaggedError('InquiryRejectedError')<{
  readonly reason: InquiryFailureCode | 'malformed';
}> {}

export class InquiryTimeoutError extends Data.TaggedError('InquiryTimeoutError')<{}> {}

export type InquiryError =
  | InquiryValidationError
  | InquiryNetworkError
  | InquiryRejectedError
  | InquiryTimeoutError;

/** Server side: why an inquiry was not emailed; becomes `{ ok: false, error: code }`. */
export class InquiryFailure extends Data.TaggedError('InquiryFailure')<{
  readonly code: InquiryFailureCode;
  readonly cause?: unknown;
}> {}

export class PreferenceStorageError extends Data.TaggedError('PreferenceStorageError')<{
  readonly key: string;
  readonly cause: unknown;
}> {}
