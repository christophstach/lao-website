import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    solid({
      // Start mode with authored entries (src/App.tsx inside src/Document.tsx): the client entry
      // loads after the page and hydrates on the first interaction (src/shared/hydration.ts).
      // The plugin streams server-side rendering and serves "use server" functions at /_server;
      // the middleware sets the CSP nonce and security headers on every Worker response.
      start: {
        entries: { server: './src/entry-server.tsx', client: './src/entry-client.tsx' },
        middleware: './src/server/middleware.ts',
        // The entries wrap the app in <DevToolbar> themselves (as the generated ones do), so the
        // toolbar settles with the app; the plugin's own mount would start before hydration.
        devtools: false,
      },
      ssr: true,
      serverFunctions: true,
    }),
  ],
  // `cloudflare:*` modules are provided by the Cloudflare Workers runtime; never bundled. `build` (not only the ssr
  // environment) because the plugin's buildApp hook runs a further build that resolves it too.
  ssr: { external: ['cloudflare:workers', 'cloudflare:email'] },
  build: {
    target: 'es2023',
    rolldownOptions: { external: ['cloudflare:workers', 'cloudflare:email'] },
  },
});
