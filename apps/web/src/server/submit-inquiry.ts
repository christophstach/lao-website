'use server';

import { getRequestEvent } from '@solidjs/web';

import type { InquiryResultEncoded } from '../shared/schemas';
import { handleInquiry } from './inquiries';
import { serverRuntime } from './runtime';

/**
 * Server function for the contact form. Compiled by @solidjs/vite-plugin into an RPC
 * call to the `/_server` endpoint on the client; runs in the Cloudflare Worker.
 */
export async function submitInquiry(input: unknown): Promise<InquiryResultEncoded> {
  // Read the request before any await.
  const headers = getRequestEvent()?.request.headers;
  const context = {
    ip: headers?.get('cf-connecting-ip') ?? 'unknown',
    locale: headers?.get('accept-language')?.slice(0, 35) ?? null,
  };
  const result = await serverRuntime.runPromise(handleInquiry(input, context));
  return result;
}
