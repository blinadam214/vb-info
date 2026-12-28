import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vb-info.fr',
  integrations: [sitemap({ filter: (page) => !/\/(devis|site-pirate)\/(merci|erreur)\/$/.test(page) })],
  // Tout le CSS dans des fichiers : permet une CSP sans 'unsafe-inline'.
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
