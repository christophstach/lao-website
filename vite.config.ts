import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    solid({
      // Start mode: the plugin owns the entries (src/App.tsx inside src/Document.tsx),
      // streams server-side rendering and serves "use server" functions at /_server.
      // The middleware sets the CSP nonce and security headers on every Worker response.
      // clientSetup: hydrate on the first interaction, not at load (see src/client-setup.ts).
      start: { middleware: './src/server/middleware.ts', clientSetup: './src/client-setup.ts' },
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
