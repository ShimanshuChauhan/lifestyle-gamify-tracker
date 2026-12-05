import { defineConfig, devices } from '@playwright/test';

const PORT = 3123;
export const E2E_EMAIL = 'owner@example.test';
const DATABASE_URL = process.env.E2E_DATABASE_URL ?? 'postgres://postgres:dev@localhost:54329/tracker';

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  use: { ...devices['Pixel 7'], baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL,
      ALLOWED_EMAIL: E2E_EMAIL,
      AUTH_SECRET: 'e2e-only-secret-that-is-long-enough-123',
      E2E_TEST_LOGIN: '1',
    },
  },
});
