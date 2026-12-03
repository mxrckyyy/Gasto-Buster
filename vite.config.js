import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const isCapacitor = mode === 'capacitor';

  return {
    // Capacitor serves the built web assets locally inside Android WebView.
    // A relative base keeps emitted asset URLs portable in that environment,
    // while normal web/PWA builds keep Vite's default absolute-root behavior.
    base: isCapacitor ? './' : '/',
    plugins: [
      react(),
      tailwindcss(),
      // Keep PWA/service worker behavior for normal web builds only.
      // The native Capacitor build must not generate or register a service worker.
      ...(!isCapacitor
        ? [
            VitePWA({
              registerType: 'autoUpdate',
              injectRegister: 'auto',
              devOptions: { enabled: false },
              manifest: {
                id: '/',
                name: 'Gasto Buster - Student Expense Tracker',
                short_name: 'GastoBuster',
                description:
                  'Local-first student expense tracker with daily allowance alerts.',
                lang: 'en',
                dir: 'ltr',
                start_url: '/',
                scope: '/',
                display: 'standalone',
                background_color: '#020817',
                theme_color: '#0f172a',
                icons: [
                  {
                    src: '/icons/icon-192.png',
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'any maskable',
                  },
                  {
                    src: '/icons/icon-512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'any maskable',
                  },
                ],
              },
              workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
                cleanupOutdatedCaches: true,
                clientsClaim: true,
                skipWaiting: true,
                navigateFallback: 'index.html',
                navigateFallbackDenylist: [
                  /^\/sw\.js$/,
                  /^\/registerSW\.js$/,
                  /^\/manifest\.webmanifest$/,
                ],
                runtimeCaching: [
                  {
                    urlPattern: ({ sameOrigin, request }) =>
                      sameOrigin &&
                      request.method === 'GET' &&
                      request.mode !== 'navigate',
                    handler: 'StaleWhileRevalidate',
                    options: {
                      cacheName: 'gasto-buster-runtime',
                      expiration: {
                        maxEntries: 60,
                        maxAgeSeconds: 60 * 60 * 24 * 30,
                      },
                      cacheableResponse: { statuses: [0, 200] },
                    },
                  },
                ],
              },
            }),
          ]
        : []),
    ],
    build: {
      rollupOptions: {
        output: {
          // Dedicated vendor chunks so the entry bundle stays small.
          //
          // Function form, not the object form from the docs: Vite's object
          // form resolves bare specifiers into orphan modules that don't match
          // the module graph �?" it silently pulled react-dom into the recharts
          // chunk, which made the entry eagerly modulepreload it. The function
          // classifies the real resolved ids instead.
          //
          // Every package imported by the entry (react, forms, icons, zod) is
          // named explicitly; the recharts chunk claims only the recharts
          // package itself and Rollup's manual-chunk dependency walk sweeps its
          // d3/victory/lodash tree in after it. Anything unclassified stays out
          // of the recharts chunk, so a future eager dep can never make
          // Recharts load eagerly.
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('react-hook-form') || id.includes('@hookform')) {
              return 'forms';
            }
            if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
              return 'vendor';
            }
            if (/[\\/]node_modules[\\/]lucide-react[\\/]/.test(id)) return 'lucide';
            if (/[\\/]node_modules[\\/]zod[\\/]/.test(id)) return 'zod';
            if (/[\\/]node_modules[\\/]recharts[\\/]/.test(id)) return 'recharts';
            return undefined;
          },
        },
      },
    },
  };
});
