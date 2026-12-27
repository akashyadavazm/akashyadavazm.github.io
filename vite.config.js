import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig({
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

        const rootFiles = ['CNAME', 'robots.txt', 'sitemap.xml'];
        for (const file of rootFiles) {
          const src = path.resolve(file);
          const dest = path.resolve('dist', file);
          if (fs.existsSync(src)) {
            fs.copyFileSync(src, dest);
          }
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
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
            return 'vendor-firebase';
          }
          if (id.includes('node_modules/gsap')) {
            return 'vendor-gsap';
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/quill')) {
            return 'vendor-quill';
          }
          return undefined;
        },
      },
    },
  },
});
