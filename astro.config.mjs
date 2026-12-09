// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://pedrohlustosa.github.io',
  base: '/cards-site',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
