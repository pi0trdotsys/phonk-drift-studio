// @ts-check
const { defineConfig } = require('@playwright/test');

const PORT = 4173;
module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    // lokalnie można użyć zainstalowanego Chrome: PW_CHANNEL=chrome npm run test:e2e
    channel: process.env.PW_CHANNEL || undefined,
    launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
  },
  webServer: { command: 'node tests/serve.js', port: PORT, reuseExistingServer: !process.env.CI, env: { PORT: String(PORT) } },
});
