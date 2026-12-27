import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    {
      name: 'copy-static-assets',
      closeBundle() {
        const assetsSrc = path.resolve('assets');
        const assetsDest = path.resolve('dist/assets');
        if (fs.existsSync(assetsSrc)) {
          fs.mkdirSync(assetsDest, { recursive: true });
          fs.cpSync(assetsSrc, assetsDest, { recursive: true });
        }

        const rootFiles = ['CNAME', 'robots.txt', 'sitemap.xml', '.nojekyll'];
        for (const file of rootFiles) {
          const src = path.resolve(file);
          const dest = path.resolve('dist', file);
          if (fs.existsSync(src)) {
            fs.copyFileSync(src, dest);
          }
        }

        const nojekyllDest = path.resolve('dist/.nojekyll');
        if (!fs.existsSync(nojekyllDest)) {
          fs.writeFileSync(nojekyllDest, '');
        }
      },
    },
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        privacy: 'privacy-policy.html',
      },
    },
  },
});
