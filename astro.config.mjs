// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// SITE_URL and BASE_PATH come from the GitHub Pages workflow (a project site lives under
// /<repo>/). Locally both are unset: the site is served from the root as usual.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH || '/',
  vite: {
    plugins: [tailwindcss()]
  }
});
