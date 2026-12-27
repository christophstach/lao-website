import solid from '@solidjs/vite-plugin';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'solid',
      autoCodeSplitting: true,
      routesDirectory: './src/routes',
      generatedRouteTree: './src/routeTree.gen.ts',
      quoteStyle: 'single',
      semicolons: true,
    }),
    solid({
      // Start mode: the plugin owns the entries (src/App.tsx inside src/Document.tsx),
      // streams server-side rendering and serves "use server" functions at /_server.
      // The middleware sets the CSP nonce and security headers on every Worker response.
      start: { middleware: './src/server/middleware.ts' },
      ssr: true,
      serverFunctions: true,
    }),
  ],
  // `cloudflare:*` modules are provided by the Cloudflare Workers runtime; never bundled. `build` (not only the ssr
  // environment) because the plugin's buildApp hook runs a further build that resolves it too.
  ssr: { external: ['cloudflare:workers', 'cloudflare:email'] },
  build: {
    target: 'es2023',
    // Fonts stay files, however small: the CSP (src/server/middleware.ts) blocks `data:` fonts.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
    rolldownOptions: { external: ['cloudflare:workers', 'cloudflare:email'] },
  },
});
