import { defineConfig, devices } from '@playwright/test'
import {
  CONSENT_COOKIE,
  serializeConsent,
} from './src/modules/privacy/cookie-consent'
import { ADMIN_EMAIL } from './src/__tests__/e2e/support/actions'
import { E2E_SERVICES } from './src/__tests__/support/test-services'

const PORT = 3200
const FAKE_MICROSOFT_URL = 'http://localhost:3201'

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
    baseURL: `http://localhost:${PORT}`,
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
      command: `npx next build && npx next start -p ${PORT}`,
      timeout: 180_000,
      url: `http://localhost:${PORT}/api`,
      env: {
        NEXT_DIST_DIR: '.next-test',
        APP_URL: `http://localhost:${PORT}`,
        DATABASE_URL: E2E_SERVICES.databaseUrl,
        REDIS_URL: E2E_SERVICES.redisUrl,
        SESSION_SECRET: 'segredo-usado-apenas-nos-testes-e2e',
        MICROSOFT_CLIENT_ID: 'portal-teste',
        MICROSOFT_CLIENT_SECRET: 'segredo-de-teste',
        MICROSOFT_TENANT_ID: '11111111-1111-1111-1111-111111111111',
        CALENDAR_ORGANIZER_EMAIL: 'agenda@kroton.com.br',
        MICROSOFT_LOGIN_URL: FAKE_MICROSOFT_URL,
        MICROSOFT_GRAPH_URL: FAKE_MICROSOFT_URL,
        GOOGLE_ANALYTICS_ID: 'G-TESTE12345',
        PRIVACY_CONTROLLER_NAME: 'Organização de teste',
        PRIVACY_OFFICER_NAME: '',
        PRIVACY_CONTACT_EMAIL: 'privacidade@exemplo.com',
        RESEND_API_KEY: '',
        RESERVATION_COPY_EMAILS: '',
        ADMIN_EMAILS: ADMIN_EMAIL,
        WEBHOOK_ALLOW_PRIVATE_NETWORK: 'true',
      },
    },
  ],
})
