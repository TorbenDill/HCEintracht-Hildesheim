import { defineConfig, devices } from '@playwright/test';
/**
 * E2E-Tests gegen die passwortgeschützte Testumgebung.
 * BASE_URL (Standard: Netlify-Vorschau) und PREVIEW_PASSWORD als Umgebungsvariablen.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  retries: 1,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: process.env['BASE_URL'] ?? 'https://bkk-akademie-relaunch.netlify.app', locale: 'de-DE', trace: 'off', ...(process.env['PW_CHROMIUM'] ? { launchOptions: { executablePath: process.env['PW_CHROMIUM'] } } : {}) },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
});
