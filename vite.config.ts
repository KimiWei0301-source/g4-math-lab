import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifestFilename: 'manifest.webmanifest',
      manifest: {
        id: './',
        name: '星狐互動學習館',
        short_name: '星狐學習館',
        description:
          '台灣國小中高年級五科互動學習網，完整支援離線學習與跨裝置免帳號進度同步。',
        lang: 'zh-TW',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0f172a',
        background_color: '#f1f5f9',
        icons: [
          {
            src: './icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: './icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: './icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          if (
            id.includes('/src/components/atlas/') ||
            id.includes('/src/components/feynman/') ||
            id.includes('/src/components/mock-exam/')
          ) {
            return 'review-engines';
          }
          if (
            id.includes('/src/units/') &&
            /(Engine|Generator|Math|Geometry|Assets|StorySkins|Helpers)\.ts$/.test(id)
          ) {
            return 'unit-engines';
          }
          return undefined;
        },
      },
    },
  },
});
