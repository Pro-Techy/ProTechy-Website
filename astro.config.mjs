// @ts-check
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()]
  },
  site: 'https://www.protechy.com.ng',
  integrations: [sitemap({
    filter: (page) => {
      const path = new URL(page).pathname.replace(/\/+$/, '') || '/';
      return !['/account', '/cart', '/checkout', '/admin', '/career-admin', '/course-admin', '/event-admin', '/hiring-admin'].includes(path);
    }
  }), react()]
});