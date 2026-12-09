// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://miles.cyruns.com',
  integrations: [sitemap()],
  image: {
    domains: ['miles.cyruns.com', 'cyruns.com'],
  },
  vite: {
    plugins: [tailwindcss()],
    // Enquiry forms post to the CYRUNS mailer at /mail/*.php on miles.cyruns.com.
    // While running locally (npm run dev / preview) those requests are forwarded there,
    // so enquiries sent from your laptop really reach the team.
    server: { proxy: { '/mail': { target: 'https://miles.cyruns.com', changeOrigin: true, secure: true } } },
    preview: { proxy: { '/mail': { target: 'https://miles.cyruns.com', changeOrigin: true, secure: true } } },
  },
});
