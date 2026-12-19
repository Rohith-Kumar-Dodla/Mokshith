import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const brand = JSON.parse(readFileSync(new URL('./src/brand.json', import.meta.url), 'utf8'));

const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'storefront-brand-metadata',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace(/\{\{brand\.(\w+)\}\}/g, (_, key) => escapeHtml(brand[key])),
      },
    },
  ],
});
