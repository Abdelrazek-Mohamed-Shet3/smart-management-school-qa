// @ts-check
const fs = require('fs');
const { defineConfig } = require('@playwright/test');

const macChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const useLocalMacChrome = !process.env.CI && fs.existsSync(macChromePath);

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45 * 1000,
  expect: {
    timeout: 10 * 1000,
  },
  fullyParallel: false,
  workers: process.env.CI ? 2 : 2,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: process.env.SMS_BASE_URL || 'https://smartmanagementschool.com',
    headless: true,
    viewport: { width: 1280, height: 800 },
    actionTimeout: 15 * 1000,
    navigationTimeout: 30 * 1000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      ...(useLocalMacChrome ? { executablePath: macChromePath } : {}),
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    },
  },
});
