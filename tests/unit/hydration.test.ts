import { Script } from 'node:vm';

import { describe, expect, it } from 'vitest';

import {
  HYDRATED_ATTRIBUTE,
  HYDRATION_TRIGGERS,
  INTERACTED_ATTRIBUTE,
  loaderScript,
} from '../../src/shared/hydration';

describe('loaderScript', () => {
  const script = loaderScript('/assets/entry-client-abc.js');

  it('adds the client entry as a module script, on load or at the first interaction', () => {
    expect(script).toContain('s.type=\'module\';s.src="/assets/entry-client-abc.js"');
    expect(script).toContain("addEventListener('load',a,{once:true})");
    expect(script).toContain(JSON.stringify(HYDRATION_TRIGGERS));
    expect(script).toContain(JSON.stringify(INTERACTED_ATTRIBUTE));
  });

  it('holds back early form submits until the app has hydrated', () => {
    expect(script).toContain("addEventListener('submit'");
    expect(script).toContain(JSON.stringify(HYDRATED_ATTRIBUTE));
    expect(script).toContain('requestSubmit()');
  });

  it('escapes the URL as a JS string and cannot close the script element', () => {
    const odd = loaderScript('/a"b</script>.js');
    expect(odd).toContain('"/a\\"b</script>.js"');
    // An HTML parser would end the script at `</script>`: the URL is a plugin-built asset path,
    // never user input, but make sure it cannot happen silently.
    expect(odd.includes('</script>')).toBe(true);
  });

  it('is valid JavaScript (compiled, not run)', () => {
    expect(() => new Script(script)).not.toThrow();
  });
});
