import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Group project v1.1 · Setup lead 2418784
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],

      manifest: {
        name: 'CampusEats · s1-Moon-gp10',
        short_name: 'CampusEats',
        description: 'Pre-order food from IIUM mahallah vendors.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#ce8d79',
        background_color: '#ffffff',

        icons: [
          {
            src: '/icons/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },

      workbox: {
        // Precache the application shell
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],

        // Allow application pages to open offline
        navigateFallback: '/index.html',

        // Firebase authentication requires internet
        navigateFallbackDenylist: [/^\/__\//],

        
        runtimeCaching: [
          // Feature: Promotions · owner 2418784
          // Cache fixed promotion guidelines and discount presets
          {
            urlPattern: ({ url }) =>
              url.pathname === '/data/promotions.json', //which HTTP request to intercept
            handler: 'StaleWhileRevalidate', //Returns the cached response immediately, if available, while fetching an updated copy in the background.
            options: {
              cacheName: 'promotions-data',
            },
          },

          // Feature: Easy ordering (OKU) · owner 2418652

          // Feature: Vendor insights · owner 2417864

          // Feature: Order chat · owner 2414950

          // Feature: Ratings and reviews · owner 2413042

          // App: menu photos · Setup lead 2418784
          {
            urlPattern: ({ request }) =>
              request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],

  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },
})
