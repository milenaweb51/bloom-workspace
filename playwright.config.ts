import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4175',
    channel: process.env.BLOOM_USE_CHROME ? 'chrome' : undefined,
    locale: 'ru-RU',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4175 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4175/',
    reuseExistingServer: !process.env.CI,
  },
});
