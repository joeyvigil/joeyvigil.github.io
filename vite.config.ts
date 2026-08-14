import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `BASE_PATH=/repo-name/ npm run build` when deploying to a GitHub Pages
// project sub-path. Vercel / Cloudflare Pages / a custom domain need nothing.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    cssTarget: 'chrome111',
  },
});
