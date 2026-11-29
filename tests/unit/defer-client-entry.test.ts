import { describe, expect, it } from 'vitest';

import { deferClientEntry, deferClientEntryStream } from '../../src/server/defer-client-entry';

const TAG =
  '<script type="module" nonce="n0nce" src="/assets/virtual_solid-ssr-entry-client-abc.js" async></script>';
const page = (head: string) =>
  `<html lang="es"><head><title>María</title>${head}</head><body><p>Año · Barcelona</p></body></html>`;

const readAll = async (stream: ReadableStream<Uint8Array>): Promise<string> => {
  const decoder = new TextDecoder();
  let text = '';
  for await (const chunk of stream) text += decoder.decode(chunk, { stream: true });
  return text + decoder.decode();
};

/** A stream that delivers `text` as UTF-8 in pieces of `size` bytes (splitting characters too). */
const streamOf = (text: string, size: number): ReadableStream<Uint8Array> => {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream({
    start(controller) {
      for (let at = 0; at < bytes.length; at += size)
        controller.enqueue(bytes.slice(at, at + size));
      controller.close();
    },
  });
};

describe('deferClientEntry', () => {
  it('replaces the entry tag with a loader that keeps the nonce and the script URL', () => {
    const html = deferClientEntry(page(TAG));
    expect(html).not.toContain(TAG);
    expect(html).toContain('<script nonce="n0nce">(function(){');
    expect(html).toContain('"/assets/virtual_solid-ssr-entry-client-abc.js"');
    expect(html).toContain("addEventListener('load',a,{once:true})");
    expect(html).toContain('"data-interacted"');
    expect(html).toContain("addEventListener('submit'");
  });

  it('leaves pages without the tag alone', () => {
    const html = page('<script nonce="x">var a=1</script>');
    expect(deferClientEntry(html)).toBe(html);
  });
});

describe('deferClientEntryStream', () => {
  it.each([1, 3, 7, 64, 100_000])(
    'rewrites across %i-byte chunks, keeping the text intact',
    async (size) => {
      const html = page(TAG);
      expect(await readAll(deferClientEntryStream(streamOf(html, size)))).toBe(
        deferClientEntry(html),
      );
    },
  );

  it('passes a body without a head through', async () => {
    expect(await readAll(deferClientEntryStream(streamOf('{"ok":true}', 4)))).toBe('{"ok":true}');
  });
});
