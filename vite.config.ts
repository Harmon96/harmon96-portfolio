import { defineConfig } from 'vite';
import { normalizeBase, playgroundPath } from './src/lib/routes.ts';
import { themeIds, themeStorageKey } from './src/lib/theme.ts';

const base = normalizeBase(process.env.PORTFOLIO_BASE_PATH ?? '/');
const path = base.slice(0, -1) + playgroundPath;
const playgroundUrls = [path, path.slice(0, -1), path + 'index.html'];

export default defineConfig({
  base,
  plugins: [{
    name: 'portfolio-before-paint',
    transformIndexHtml() {
      // A build shares this template across routes. Restore before first paint on Playground only.
      return [{
        tag: 'script',
        injectTo: 'head-prepend',
        children: `if (${JSON.stringify(playgroundUrls)}.includes(location.pathname)) {
          document.documentElement.dataset.theme = 'spatial';
          try {
            const theme = JSON.parse(localStorage.getItem(${JSON.stringify(themeStorageKey)}))?.theme;
            if (${JSON.stringify(themeIds)}.includes(theme)) document.documentElement.dataset.theme = theme;
          } catch {}
        }`,
      }, {
        tag: 'script',
        injectTo: 'head-prepend',
        // Reserve the first frame until hydration. A slow or failed startup still opens the home page.
        children: `try {
          const home = ${JSON.stringify([base, base + 'index.html'])}.includes(location.pathname);
          const key = 'harmon96-portfolio:home-opening:v1';
          if (home && !location.hash && !sessionStorage.getItem(key) &&
              !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData &&
              performance.getEntriesByType('navigation')[0]?.type !== 'back_forward' &&
              typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
            sessionStorage.setItem(key, '1');
            document.documentElement.dataset.openingPending = '';
            setTimeout(() => delete document.documentElement.dataset.openingPending, 2500);
          }
        } catch {}`,
      }];
    },
  }],
  esbuild: { jsx: 'automatic' },
});
