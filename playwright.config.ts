import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // Both sites are public demos, so CI tolerates a temporary network problem.
  retries: isCI ? 2 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'unit', testDir: './tests/unit' },
    {
      name: 'demowebshop',
      testDir: './tests/demowebshop',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://demowebshop.tricentis.com' },
    },
    {
      name: 'webscraper',
      testDir: './tests/webscraper',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://webscraper.io' },
    },
  ],
});
