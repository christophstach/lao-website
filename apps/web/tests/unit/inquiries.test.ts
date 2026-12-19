import { Effect, Layer, Schema } from 'effect';
import { describe, expect, it } from 'vitest';

import { handleInquiry } from '../../src/server/inquiries';
import {
  InquiryMailer,
  InquiryRateLimiter,
  type InquiryDraft,
} from '../../src/server/inquiry-services';
import { InquiryFailure } from '../../src/shared/errors';
import { InquiryResultSchema } from '../../src/shared/schemas';

const context = { ip: '203.0.113.7', locale: 'es-ES' };

const validInput = {
  name: '  Ana  ',
  email: ' ana@example.com ',
  category: 'performance',
  message: '  Hola, me gustaría hablar de un proyecto.  ',
  website: '',
};

/** Test layers: record what would be mailed; allow or refuse per test. */
const makeLayer = (options: { readonly allow?: boolean; readonly mailFails?: boolean } = {}) => {
  const sent: Array<InquiryDraft> = [];
  const limited: Array<string> = [];
  const layer = Layer.mergeAll(
    Layer.succeed(InquiryMailer, {
      send: (draft) =>
        options.mailFails === true
          ? Effect.fail(new InquiryFailure({ code: 'unavailable' }))
          : Effect.sync(() => {
              sent.push(draft);
            }),
    }),
    Layer.succeed(InquiryRateLimiter, {
      allow: (key) =>
        Effect.sync(() => {
          limited.push(key);
          return options.allow ?? true;
        }),
    }),
  );
  return { layer, sent, limited };
};

const run = (input: unknown, layer: Layer.Layer<InquiryMailer | InquiryRateLimiter>) =>
  Effect.runPromise(handleInquiry(input, context).pipe(Effect.provide(layer)));

describe('handleInquiry', () => {
  it('trims, rate-limits by IP and mails a valid inquiry', async () => {
    const { layer, sent, limited } = makeLayer();
    const result = await run(validInput, layer);

    expect(result.ok).toBe(true);
    expect(limited).toEqual([context.ip]);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.inquiry.name).toBe('Ana');
    expect(sent[0]?.inquiry.email).toBe('ana@example.com');
    expect(sent[0]?.locale).toBe('es-ES');
    // The answer is the wire form: it decodes on the client.
    const decoded = Schema.decodeSync(InquiryResultSchema)(result);
    expect(decoded.ok && decoded.receipt.referenceId).toMatch(/^LAO-[0-9A-F]{10}$/u);
  });

  it('rejects invalid input without touching the bindings', async () => {
    const { layer, sent, limited } = makeLayer();
    const result = await run({ ...validInput, email: 'not-an-email' }, layer);

    expect(result).toEqual({ ok: false, error: 'invalid' });
    expect(limited).toEqual([]);
    expect(sent).toEqual([]);
  });

  it('rejects oversized input', async () => {
    const { layer } = makeLayer();
    const result = await run({ ...validInput, message: 'x'.repeat(20_000) }, layer);
    expect(result).toEqual({ ok: false, error: 'invalid' });
  });

  it('answers a filled honeypot with a decoy receipt and sends nothing', async () => {
    const { layer, sent, limited } = makeLayer();
    const result = await run({ ...validInput, website: 'https://spam.example' }, layer);

    expect(result.ok).toBe(true);
    expect(limited).toEqual([]);
    expect(sent).toEqual([]);
  });

  it('reports rate limiting', async () => {
    const { layer, sent } = makeLayer({ allow: false });
    const result = await run(validInput, layer);

    expect(result).toEqual({ ok: false, error: 'rate_limited' });
    expect(sent).toEqual([]);
  });

  it('reports a mail failure as unavailable', async () => {
    const { layer } = makeLayer({ mailFails: true });
    const result = await run(validInput, layer);
    expect(result).toEqual({ ok: false, error: 'unavailable' });
  });
});
