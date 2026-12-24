import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import basicSsl from '@vitejs/plugin-basic-ssl'

// navigator.share() with files needs a secure context, and only localhost is
// exempt — so testing the share sheet on a phone over http://<lan-ip> silently
// falls back to downloading the PNG. `npm run dev:https` serves the dev server
// over HTTPS with a self-signed certificate; accept the browser warning once on
// the phone and sharing works properly.
const httpsDev = process.env.VITE_HTTPS === '1'

export default defineConfig({
  base: '/clmandarin/',
  server: httpsDev ? { host: true } : undefined,
  plugins: [
    ...(httpsDev ? [basicSsl()] : []),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icon.svg',
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
        'data/hsk-all.json',
        'data/chengyu.json',
        'data/hsk-course-extra.json',
      ],
      manifest: {
        name: 'CLMandarin',
        short_name: 'CLMandarin',
        description: 'Offline HSK 1-6 Mandarin flashcard app',
        theme_color: '#C41E3A',
        background_color: '#0f172a',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png}'],
        // The traditional converter (~1 MB) is only for people who switch to 繁:
        // cached on first use instead of precached.
        globIgnores: ['**/node_modules/**/*', '**/cn2t-*.js'],
        // CC-CEDICT (~9 MB) is fetched on the first word look-up, not precached,
        // then served from this cache so look-ups keep working offline.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/assets\/cn2t-[^/]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'traditional-converter', expiration: { maxEntries: 1 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/data/cedict.txt'),
            handler: 'CacheFirst',
            options: { cacheName: 'cedict', expiration: { maxEntries: 1 } },
          },
        ],
      },
    }),
  ],
})
