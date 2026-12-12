import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { swManifestIntegration } from './scripts/sw-manifest-integration.mjs';

const privateSitemapPaths = [
  '/auth/',
  '/404',
  '/app/pengaturan',
  '/app/favorit',
  '/app/bacaanku',
  '/app/catatan',
  '/app/surah-pilihan',
  '/app/progres',
  '/app/hafalan',
  '/app/khataman',
  '/app/notifikasi',
];

export default defineConfig({
  site: 'https://teras-quran.vercel.app',
  output: 'static',
  integrations: [
    preact({ compat: false }),
    sitemap({
      filter: (page) => !privateSitemapPaths.some((path) => page.includes(path)),
    }),
    swManifestIntegration(),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': new URL('./src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
      },
    },
  },
});
