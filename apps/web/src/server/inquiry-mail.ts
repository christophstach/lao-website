import 'server-only';
import { DateTime } from 'effect';

import { UI_COPY } from '../content/ui-copy';
import type { InquiryReceipt, InquiryRequest } from '../shared/schemas';

/**
 * Builds the notification email for an inquiry as a raw RFC 5322 message — what Email Routing's
 * `send_email` binding expects. Every header value made from user input is either an RFC 2047
 * encoded-word or a strictly checked address, so no input can add or break header lines.
 */

const encoder = new TextEncoder();

const base64 = (bytes: Uint8Array) => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCodePoint(byte);
  return btoa(binary);
};

/** UTF-8 encoded-words of at most 45 bytes each (≤ 75 chars), never splitting a character. */
const encodeWords = (text: string) => {
  const words: Array<string> = [];
  let chunk: Array<number> = [];
  for (const char of text) {
    const bytes = encoder.encode(char);
    if (chunk.length + bytes.length > 45) {
      words.push(`=?UTF-8?B?${base64(Uint8Array.from(chunk))}?=`);
      chunk = [];
    }
    chunk.push(...bytes);
  }
  if (chunk.length > 0 || words.length === 0) {
    words.push(`=?UTF-8?B?${base64(Uint8Array.from(chunk))}?=`);
  }
  return words.join('\r\n ');
};

/** Base64 body, wrapped at 76 characters per line (RFC 2045). */
const encodeBody = (text: string) =>
  (base64(encoder.encode(text)).match(/.{1,76}/gu) ?? []).join('\r\n');

/** Conservative dot-atom address check; only such addresses go into a header. */
const SAFE_ADDRESS = /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/u;

const domainOf = (address: string) => address.slice(address.lastIndexOf('@') + 1);

export interface InquiryMail {
  readonly from: string;
  readonly to: string;
  readonly raw: string;
}

export const buildInquiryMail = (options: {
  readonly from: string;
  readonly to: string;
  readonly inquiry: InquiryRequest;
  readonly receipt: InquiryReceipt;
  readonly locale: string | null;
}): InquiryMail => {
  const { from, to, inquiry, receipt, locale } = options;
  // The site owner reads these in the site's main language.
  const copy = UI_COPY.es.sections.contact;
  const category = copy.categories[inquiry.category];
  const replyTo = SAFE_ADDRESS.test(inquiry.email)
    ? `Reply-To: ${encodeWords(inquiry.name)} <${inquiry.email}>`
    : undefined;

  const body = [
    `${copy.nameLabel}: ${inquiry.name}`,
    `${copy.emailLabel}: ${inquiry.email}`,
    `${copy.categoryLabel}: ${category}`,
    '',
    inquiry.message,
    '',
    '—',
    `Ref. ${receipt.referenceId} · ${DateTime.formatIso(receipt.receivedAt)}`,
    ...(locale === null ? [] : [`Accept-Language: ${locale}`]),
  ].join('\n');

  const headers = [
    `From: ${encodeWords('La O · Web')} <${from}>`,
    `To: <${to}>`,
    ...(replyTo === undefined ? [] : [replyTo]),
    `Subject: ${encodeWords(`[La O] ${category} — ${inquiry.name}`)}`,
    `Date: ${DateTime.toDateUtc(receipt.receivedAt).toUTCString()}`,
    `Message-ID: <${receipt.referenceId}.${crypto.randomUUID()}@${domainOf(from)}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ];

  return { from, to, raw: `${headers.join('\r\n')}\r\n\r\n${encodeBody(body)}\r\n` };
};
