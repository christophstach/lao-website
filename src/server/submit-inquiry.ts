'use server';

import { getRequestEvent } from '@solidjs/web';
import { Effect } from 'effect';

import type { InquiryResult } from '../domain/schemas';
import { handleInquiry } from './inquiries';

/**
 * Server function for the contact form. Compiled by @solidjs/vite-plugin into an RPC
 * call to the `/_server` endpoint on the client; runs in the Cloudflare Worker.
 */
export async function submitInquiry(input: unknown): Promise<InquiryResult> {
  // Read the request before any await.
  const headers = getRequestEvent()?.request.headers;
  const context = {
    ip: headers?.get('cf-connecting-ip') ?? 'unknown',
    locale: headers?.get('accept-language')?.slice(0, 35) ?? null,
  };
  return Effect.runPromise(handleInquiry(input, context));
}
