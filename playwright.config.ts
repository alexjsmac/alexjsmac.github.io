import { defineConfig, devices } from '@playwright/test'

/**
 * Headless smoke test against a prebuilt `dist` (via `vite preview`): the
 * only check here that actually runs the site. SwiftShader is slow and CI
 * runners are small, so this stays single-worker, with retries on CI.
 */
export default defineConfig({
  testDir: 'tests/smoke',
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: [
            '--use-gl=angle',
            '--use-angle=swiftshader',
            '--enable-webgl',
            '--ignore-gpu-blocklist',
          ],
        },
      },
    },
  ],
  webServer: {
    // Serves the prebuilt dist/, so `npm run build` has to run first.
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['github']]
    : 'list',
})
