import { httpStatus } from '@solidjs/web';
import type { JSX } from '@solidjs/web';
import { Effect } from 'effect';
import { Errored } from 'solid-js';

import { UI_COPY } from '../content/ui-copy';
import { appRuntime } from '../runtime/app-runtime';
import { PreferencesService } from '../services/preferences';

interface AppErrorBoundaryProps {
  readonly children: JSX.Element;
}

/**
 * Production error boundary around the document and the app (what the plugin's generated
 * entries add with `productionErrorBoundary`): a render failure answers HTTP 500 with a short
 * message in the visitor's language instead of a broken page. In development errors propagate
 * to Vite's overlay, as with the generated entries.
 */
export function AppErrorBoundary(props: AppErrorBoundaryProps) {
  if (import.meta.env.DEV) return props.children;
  return (
    <Errored
      fallback={(error) => {
        void appRuntime.runPromise(Effect.logError('render failed', error()));
        httpStatus(500);
        const { locale } = appRuntime.runSync(PreferencesService.use((prefs) => prefs.initial));
        return <p class="render-error">{UI_COPY[locale].renderError}</p>;
      }}
    >
      {props.children}
    </Errored>
  );
}
