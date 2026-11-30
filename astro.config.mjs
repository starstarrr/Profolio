// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// `site` is the production URL: canonical links, OG images and the sitemap depend on it.
// It matches the Render service name in render.yaml; change both if Render assigns another address.
export default defineConfig({
  site: 'https://xingranma.onrender.com',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'auto' },
});
