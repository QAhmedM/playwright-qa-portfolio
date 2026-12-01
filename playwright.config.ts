import { defineConfig, devices } from '@playwright/test';

const UI_BASE_URL = 'https://www.saucedemo.com';
const API_BASE_URL = 'https://restful-booker.herokuapp.com';

/** Settings shared by every UI project (desktop and mobile). */
const ui = {
  testDir: './tests/ui',
  use: {
    baseURL: UI_BASE_URL,
    /* Sauce Demo marks elements with data-test="...", so getByTestId() uses that attribute. */
    testIdAttribute: 'data-test',
  },
};

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  fullyParallel: true,
  /* Fail the build on CI if test.only was left in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only: public demo sites can have network hiccups. */
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    /* UI tests: desktop browsers */
    { name: 'chromium', ...ui, use: { ...devices['Desktop Chrome'], ...ui.use } },
    { name: 'firefox', ...ui, use: { ...devices['Desktop Firefox'], ...ui.use } },
    { name: 'webkit', ...ui, use: { ...devices['Desktop Safari'], ...ui.use } },

    /* UI tests: mobile viewports */
    { name: 'mobile-iphone', ...ui, use: { ...devices['iPhone 15'], ...ui.use } },
    { name: 'mobile-pixel', ...ui, use: { ...devices['Pixel 7'], ...ui.use } },

    /* API tests: no browser needed, so they run once in a single project. */
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: API_BASE_URL,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
