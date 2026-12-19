import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',

      manifest: {
        name: 'CampusEats · s1-Moon-gp10',
        short_name: 'CampusEats',
        start_url: '/',
        display: 'standalone',
        theme_color: '#ce8d79',

        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },

      workbox: {
        navigateFallback: '/index.html',

        runtimeCaching: [
          // Each member adds their own caching route here.
          // Feature: <name> · owner <matric>
        ],
      },
    }),
  ],

  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },
})
