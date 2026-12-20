import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const entry = (name: string) => resolve(root, name);

/** Preload the Persian display font (budget: preload only the display face). */
function preloadDisplayFont(): Plugin {
  return {
    name: 'ara-preload-display-font',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const font = Object.keys(ctx.bundle).find((n) => /vazirmatn-arabic.*\.woff2$/.test(n));
        if (!font) return html;
        const tag = `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${font}">`;
        return html.replace('</head>', `    ${tag}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadDisplayFont()],
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: ['.e2b.app'],
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        index: entry('index.html'),
        shop: entry('shop.html'),
        product: entry('product.html'),
        about: entry('about.html'),
        contact: entry('contact.html'),
        shipping: entry('shipping.html'),
        returns: entry('returns.html'),
        privacy: entry('privacy.html'),
        terms: entry('terms.html'),
        notfound: entry('404.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          if (id.includes('node_modules/lenis')) return 'lenis';
          return undefined;
        },
      },
    },
  },
});
