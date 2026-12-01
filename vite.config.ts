import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// En desarrollo, sirve /api/asesora con la misma función que usa Vercel,
// leyendo las claves de .env.local (nunca llegan al navegador).
function apiLocal(): Plugin {
  return {
    name: 'api-local',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const k of ['AI_PROVIDER', 'GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_BUSQUEDA', 'ANTHROPIC_API_KEY', 'CLAUDE_MODEL']) {
        if (env[k] && !process.env[k]) process.env[k] = env[k];
      }
      server.middlewares.use('/api/asesora', async (req, res) => {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        const mod = await import(pathToFileURL(path.resolve('api/asesora.js')).href + '?t=' + Date.now());
        const r = req as typeof req & { body?: unknown };
        try { r.body = raw ? JSON.parse(raw) : {}; } catch { r.body = {}; }
        const out = res as typeof res & { status: (c: number) => typeof out; json: (o: unknown) => void };
        out.status = (c) => { res.statusCode = c; return out; };
        out.json = (o) => { res.setHeader('content-type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };
        await mod.default(r, out);
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    apiLocal(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Musa · tu asesora de estilo',
        short_name: 'Musa',
        description: 'Colorimetría, armario, maquillaje y pelo: qué ponerte, cómo maquillarte y qué comprar.',
        lang: 'es-ES',
        theme_color: '#6D1A36',
        background_color: '#fbf5f3',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
});
