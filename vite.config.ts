import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    solid({
      // Start mode: the plugin owns the entries (src/App.tsx inside src/Document.tsx),
      // streams server-side rendering and serves "use server" functions at /_server.
      start: true,
      ssr: true,
      serverFunctions: true,
    }),
  ],
  // Provided by the Cloudflare Workers runtime; never bundled.
  ssr: { external: ['cloudflare:workers'] },
  build: {
    target: 'es2023',
    rollupOptions: { external: ['cloudflare:workers'] },
  },
});
