import { defineConfig, devices } from '@playwright/test'

// Tests run against a fresh `vite preview` on its own port. A dev server left
// running on 5173 can't be picked up by mistake: if the port is taken, the run fails.
const PORT = 4173
// Demo data exists only in the dev server, so its specs run against one.
const DEMO_PORT = 4174

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'on-first-retry' },
  projects: [
    { name: 'chromium', testIgnore: /demo\.spec\.ts$/, use: { ...devices['Desktop Chrome'] } },
    {
      name: 'demo',
      testMatch: /demo\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${DEMO_PORT}` },
    },
  ],
  webServer: [
    {
      command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: false,
    },
    {
      command: `npx vite --mode demo --port ${DEMO_PORT} --strictPort`,
      env: { VITE_DEMO_DATA: 'true' },
      url: `http://localhost:${DEMO_PORT}`,
      reuseExistingServer: false,
    },
  ],
})
