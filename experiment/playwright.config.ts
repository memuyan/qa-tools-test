import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: process.env.TEST_DIR || './tests',
  timeout: 20000,
  reporter: [['list'], ['json', { outputFile: process.env.REPORT_FILE || 'test-results.json' }]],
  use: {
    baseURL: 'http://localhost:3100',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath: '/opt/google/chrome/chrome' },
  },
});
