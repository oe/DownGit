import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://downgit.evecalm.com',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.endsWith('/auth.html'),
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          zh: 'zh-Hans',
          ja: 'ja',
          pt: 'pt-BR',
          es: 'es',
          ko: 'ko'
        }
      }
    })
  ],
  vite: {
    plugins: [tailwindcss()]
  },
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto'
  }
});
