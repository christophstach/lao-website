import { DevToolbar } from '@solidjs/start-devtools';
import type { StartServerRenderContext } from '@solidjs/vite-plugin';
import { getRequestEvent, renderToStream } from '@solidjs/web';
import manifest from 'virtual:solid-manifest';

import App from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import Document from './Document';

/**
 * Server entry (`start.entries`: authored, paired with entry-client.tsx), as the plugin documents
 * it: `render(request, context)` returns `renderToStream(app, { manifest, nonce })`. Authored
 * entries get no client-entry `<script>` injected; the plugin passes its URL as
 * `context.clientEntry`, and Document.tsx loads it after the page (see shared/hydration.ts).
 */
export function render(_request: Request, context: StartServerRenderContext) {
  const nonce = context.nonce ?? undefined;
  const signal = getRequestEvent()?.request.signal;
  return renderToStream(
    () => (
      <AppErrorBoundary>
        <Document clientEntry={context.clientEntry}>
          <AppErrorBoundary>
            <DevToolbar>
              <App />
            </DevToolbar>
          </AppErrorBoundary>
        </Document>
      </AppErrorBoundary>
    ),
    // `signal` stops the render when the request is aborted (as in the generated entry).
    { manifest, ...(nonce === undefined ? {} : { nonce }), ...(signal ? { signal } : {}) },
  );
}
