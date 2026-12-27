import { defineConfig, devices } from '@playwright/test'
import {
  CONSENT_COOKIE,
  serializeConsent,
} from './src/modules/privacy/cookie-consent'
import {
  E2E_ENV,
  E2E_PORT,
  E2E_URL,
  FAKE_MICROSOFT_URL,
} from './src/__tests__/support/e2e-server'

const ANSWERED_CONSENT = {
  origins: [],
  cookies: [
    {
      name: CONSENT_COOKIE,
      value: serializeConsent('recusado'),
      domain: 'localhost',
      path: '/',
      expires: -1,
      httpOnly: false,
      secure: false,
      sameSite: 'Lax' as const,
    },
  ],
}

export default defineConfig({
  testDir: './src/__tests__/e2e',
  globalSetup: './src/__tests__/e2e/support/global-setup.ts',
  fullyParallel: true,
  workers: 3,
  reporter: 'list',
  use: {
    baseURL: E2E_URL,
    locale: 'pt-BR',
    storageState: ANSWERED_CONSENT,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /admin/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'admin',
      testMatch: /admin/,
      dependencies: ['chromium'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node src/__tests__/e2e/support/fake-microsoft.ts',
      url: FAKE_MICROSOFT_URL,
    },
    {
      command: `npx next build && npx next start -p ${E2E_PORT}`,
      timeout: 180_000,
      url: `${E2E_URL}/api`,
      env: { ...E2E_ENV, GOOGLE_ANALYTICS_ID: 'G-TESTE12345' },
    },
  ],
})
