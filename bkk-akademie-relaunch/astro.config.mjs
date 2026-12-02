// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Statische Seitengenerierung. URLs ohne Schrägstrich am Ende, damit die
 * bestehenden TYPO3-Pfade (z. B. /akademie/gaeste-abc) 1:1 erhalten bleiben.
 */
export default defineConfig({
  site: 'https://www.bkk-akademie.de',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'auto', assets: '_assets' },
  compressHTML: true,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
  // Keine Inline-Skripte: Voraussetzung für die strikte Content-Security-Policy
  vite: { build: { assetsInlineLimit: 0 } },
});
