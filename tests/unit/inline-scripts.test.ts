import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

import { applyTheme, inlineScript, loadApp } from '../../src/inline-scripts';
import {
  HYDRATED_ATTRIBUTE,
  HYDRATION_TRIGGERS,
  INTERACTED_ATTRIBUTE,
  SUBMIT_WAIT_MS,
} from '../../src/shared/hydration';

/*
 * The inline scripts run as rendered text in an empty sandbox that only has the browser globals
 * they may use (faked below). A reference to anything else (an import, a module-level name) is a
 * ReferenceError here, as it would be in the browser.
 */

type Listener = (event: FakeEvent) => void;

class FakeEvent {
  defaultPrevented = false;
  constructor(
    readonly type: string,
    readonly target: unknown = null,
  ) {}
  preventDefault() {
    this.defaultPrevented = true;
  }
}

class FakeEventTarget {
  private readonly listeners = new Map<string, Set<Listener>>();
  addEventListener(type: string, listener: Listener) {
    const set = this.listeners.get(type) ?? new Set<Listener>();
    set.add(listener);
    this.listeners.set(type, set);
  }
  removeEventListener(type: string, listener: Listener) {
    this.listeners.get(type)?.delete(listener);
  }
  dispatch(event: FakeEvent) {
    // A Set may lose its current item while iterated (a listener removing itself).
    for (const listener of this.listeners.get(event.type) ?? []) listener(event);
    return event;
  }
}

class FakeElement {
  readonly attributes = new Map<string, string>();
  readonly dataset: Record<string, string> = {};
  type = '';
  src = '';
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
  hasAttribute(name: string) {
    return this.attributes.has(name);
  }
  removeAttribute(name: string) {
    this.attributes.delete(name);
  }
}

class FakeForm extends FakeElement {
  requestSubmitted = 0;
  submitted = 0;
  requestSubmit() {
    this.requestSubmitted += 1;
  }
  submit() {
    this.submitted += 1;
  }
}

const browser = (options: { cookie?: string; prefersDark?: boolean; readyState?: string } = {}) => {
  const window = new FakeEventTarget();
  const appended: Array<FakeElement> = [];
  const timers: Array<() => void> = [];
  let now = 0;
  const document = {
    cookie: options.cookie ?? '',
    readyState: options.readyState ?? 'interactive',
    documentElement: new FakeElement(),
    head: { append: (element: FakeElement) => appended.push(element) },
    createElement: () => new FakeElement(),
  };
  const globals = {
    window: Object.assign(window, {
      matchMedia: () => ({ matches: options.prefersDark ?? false }),
    }),
    document,
    HTMLFormElement: FakeForm,
    setTimeout: (run: () => void) => timers.push(run),
    Date: { now: () => now },
  };
  return {
    run: (script: string): unknown => runInNewContext(script, globals),
    window,
    document,
    appended,
    /** Runs the pending timers once, after moving the clock. */
    tick: (ms: number) => {
      now += ms;
      for (const run of timers.splice(0)) run();
    },
  };
};

const loader = (src = '/assets/entry-client-abc.js') =>
  inlineScript(
    loadApp,
    src,
    HYDRATION_TRIGGERS,
    INTERACTED_ATTRIBUTE,
    HYDRATED_ATTRIBUTE,
    SUBMIT_WAIT_MS,
  );

describe('inlineScript', () => {
  it('cannot close the <script> element, whatever the arguments', () => {
    expect(loader('/a</script><script>alert(1)</script>.js')).not.toMatch(/<\/script/i);
  });
});

describe('applyTheme', () => {
  const theme = (options: Parameters<typeof browser>[0]) => {
    const page = browser(options);
    page.run(inlineScript(applyTheme, 'lao_theme', 'gallery', 'stage'));
    return page.document.documentElement.dataset['theme'];
  };

  it('uses a valid theme cookie', () => {
    expect(theme({ cookie: 'a=1; lao_theme=stage', prefersDark: false })).toBe('stage');
    expect(theme({ cookie: 'lao_theme=gallery', prefersDark: true })).toBe('gallery');
  });

  it("follows the system's color scheme without a valid cookie", () => {
    expect(theme({ prefersDark: true })).toBe('stage');
    expect(theme({ cookie: 'lao_theme=neon', prefersDark: false })).toBe('gallery');
  });
});

describe('loadApp', () => {
  it('adds the client entry once, on load', () => {
    const page = browser();
    page.run(loader());
    expect(page.appended).toHaveLength(0);
    page.window.dispatch(new FakeEvent('load'));
    page.window.dispatch(new FakeEvent('load'));
    expect(page.appended).toHaveLength(1);
    expect(page.appended[0]).toMatchObject({ type: 'module', src: '/assets/entry-client-abc.js' });
    expect(page.document.documentElement.hasAttribute(INTERACTED_ATTRIBUTE)).toBe(false);
  });

  it('loads at once, and marks the interaction, when the visitor interacts before load', () => {
    const page = browser();
    page.run(loader());
    page.window.dispatch(new FakeEvent('keydown'));
    expect(page.appended).toHaveLength(1);
    expect(page.document.documentElement.hasAttribute(INTERACTED_ATTRIBUTE)).toBe(true);
    page.window.dispatch(new FakeEvent('load'));
    expect(page.appended).toHaveLength(1);
  });

  it('marks an interaction after load too (the app may still be on its way)', () => {
    const page = browser({ readyState: 'complete' });
    page.run(loader());
    expect(page.appended).toHaveLength(1);
    page.window.dispatch(new FakeEvent('click'));
    expect(page.document.documentElement.hasAttribute(INTERACTED_ATTRIBUTE)).toBe(true);
  });

  it('holds back a form submitted before hydration, then submits it through the app', () => {
    const page = browser({ readyState: 'complete' });
    page.run(loader());
    const form = new FakeForm();
    const event = page.window.dispatch(new FakeEvent('submit', form));
    expect(event.defaultPrevented).toBe(true);
    page.tick(500);
    expect(form.requestSubmitted).toBe(0);
    page.document.documentElement.setAttribute(HYDRATED_ATTRIBUTE, '');
    page.tick(50);
    expect(form.requestSubmitted).toBe(1);
    expect(form.submitted).toBe(0);
    // Once hydrated, submits are the app's.
    expect(page.window.dispatch(new FakeEvent('submit', form)).defaultPrevented).toBe(false);
  });

  it('sends the form natively if the app never hydrates', () => {
    const page = browser({ readyState: 'complete' });
    page.run(loader());
    const form = new FakeForm();
    page.window.dispatch(new FakeEvent('submit', form));
    page.tick(SUBMIT_WAIT_MS + 1);
    expect(form.submitted).toBe(1);
    expect(form.requestSubmitted).toBe(0);
  });
});
