/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Architecture statique et local-first : aucun serveur applicatif requis.
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.1.0') },
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.png', 'icons/*.svg', 'favicon.svg'],
      manifest: {
        id: './',
        name: 'Parlivoa — Un mot aujourd’hui, un monde demain',
        short_name: 'Parlivoa',
        description: 'Apprendre le français gratuitement, en népalais et en tibétain.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#10233F',
        theme_color: '#10233F',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Le shell, les polices et les scènes sont précachés : l'app fonctionne hors connexion.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        // Sous-ensembles de polices inutiles (cyrillique, grec, vietnamien) et images de lancement/marque exclus du précache.
        globIgnores: ['**/*cyrillic*', '**/*greek*', '**/*vietnamese*', '**/splash-*', '**/brand/**', '**/icon-1024.png'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/audio/'),
            handler: 'CacheFirst',
            options: { cacheName: 'parlivoa-audio', expiration: { maxEntries: 500 } },
          },
        ],
      },
    }),
  ],
  build: { target: 'es2020', sourcemap: false },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    setupFiles: ['./src/test-setup.ts'],
  },
});
