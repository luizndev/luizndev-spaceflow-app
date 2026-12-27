import { E2E_SERVICES } from './test-services.ts'

export const E2E_PORT = 3200
export const E2E_URL = `http://localhost:${E2E_PORT}`
export const FAKE_MICROSOFT_URL = 'http://localhost:3201'
export const ADMIN_EMAIL = 'chefe@empresa.com.br'

export const E2E_ENV = {
  NEXT_DIST_DIR: '.next-test',
  APP_URL: E2E_URL,
  DATABASE_URL: E2E_SERVICES.databaseUrl,
  REDIS_URL: E2E_SERVICES.redisUrl,
  SESSION_SECRET: 'segredo-usado-apenas-nos-testes-e2e',
  MICROSOFT_CLIENT_ID: 'portal-teste',
  MICROSOFT_CLIENT_SECRET: 'segredo-de-teste',
  LOGIN_DOMAINS: 'empresa.com.br',
  MICROSOFT_TENANT_ID: '11111111-1111-1111-1111-111111111111',
  CALENDAR_ORGANIZER_EMAIL: 'agenda@empresa.com.br',
  MICROSOFT_LOGIN_URL: FAKE_MICROSOFT_URL,
  MICROSOFT_GRAPH_URL: FAKE_MICROSOFT_URL,
  GOOGLE_ANALYTICS_ID: '',
  PRIVACY_CONTROLLER_NAME: 'Organização de teste',
  PRIVACY_OFFICER_NAME: '',
  PRIVACY_CONTACT_EMAIL: 'privacidade@exemplo.com',
  RESEND_API_KEY: 'chave-de-teste',
  RESEND_BASE_URL: FAKE_MICROSOFT_URL,
  RESERVATION_COPY_EMAILS: '',
  ADMIN_EMAILS: ADMIN_EMAIL,
  WEBHOOK_ALLOW_PRIVATE_NETWORK: 'true',
}
