import { defineConfig } from 'vite';
import { homeWaterIntroKey } from './src/lib/opening.ts';
import { normalizeBase } from './src/lib/routes.ts';
import { themeIds, themeStorageKey } from './src/lib/theme.ts';

const base = normalizeBase(process.env.PORTFOLIO_BASE_PATH ?? '/');

export default defineConfig({
  base,
  plugins: [{
    name: 'portfolio-before-paint',
    transformIndexHtml() {
      // Restore the user's theme before first paint.
      return [{
        tag: 'script',
        injectTo: 'head-prepend',
        children: `(() => {
          const { dataset } = document.documentElement;
          try {
            const theme = JSON.parse(localStorage.getItem(${JSON.stringify(themeStorageKey)}))?.theme;
            if (${JSON.stringify(themeIds)}.includes(theme) && theme !== 'spatial') dataset.theme = theme;
          } catch {}
        })();`,
      }, {
        tag: 'script',
        injectTo: 'head-prepend',
        // Offer the automatic intro only while the first visit is still idle.
        children: `try {
          const home = ${JSON.stringify([base, base + 'index.html'])}.includes(location.pathname);
          const key = ${JSON.stringify(homeWaterIntroKey)};
          if (home && !location.hash && !sessionStorage.getItem(key) &&
              !matchMedia('(prefers-reduced-motion: reduce)').matches &&
              performance.getEntriesByType('navigation')[0]?.type !== 'back_forward' &&
              typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
            const { dataset } = document.documentElement;
            const startupWindow = 1200;
            dataset.openingPending = String(performance.now() + startupWindow);
            const events = new AbortController();
            const cancel = () => {
              delete dataset.openingPending;
              events.abort();
            };
            const options = { capture: true, passive: true, signal: events.signal };
            for (const event of ['pointerdown', 'keydown', 'focusin', 'scroll', 'hashchange']) {
              window.addEventListener(event, cancel, options);
            }
            setTimeout(cancel, startupWindow);
          }
        } catch {}`,
      }];
    },
  }],
  esbuild: { jsx: 'automatic' },
});
