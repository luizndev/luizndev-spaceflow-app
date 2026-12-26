import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { INTEGRATION_SERVICES } from './src/__tests__/support/test-services'

const MINIMUM_COVERAGE = 80

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit:browser',
          testTimeout: 15_000,
          environment: 'jsdom',
          include: ['src/__tests__/unit/**/*.spec.{ts,tsx}'],
          exclude: ['src/__tests__/unit/server/**'],
          setupFiles: ['./src/__tests__/support/setup.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'unit:server',
          environment: 'node',
          include: ['src/__tests__/unit/server/**/*.spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          pool: 'forks',
          maxWorkers: 1,
          sequence: { groupOrder: 1 },
          environment: 'node',
          include: ['src/__tests__/integration/**/*.spec.ts'],
          setupFiles: ['./src/__tests__/integration/support/setup.ts'],
          globalSetup: ['./src/__tests__/integration/support/global-setup.ts'],
          env: {
            APP_URL: 'http://localhost:3000',
            DATABASE_URL: INTEGRATION_SERVICES.databaseUrl,
            REDIS_URL: INTEGRATION_SERVICES.redisUrl,
            SESSION_SECRET: 'segredo-usado-apenas-nos-testes-de-integracao',
            RESEND_API_KEY: '',
          },
        },
      },
    ],
    coverage: {
      include: [
        'src/{actions,modules,schemas,server,hooks,utils,services}/**/*.{ts,tsx}',
      ],
      exclude: ['**/*.types.ts', '**/*.port.ts'],
      reporter: ['text-summary', 'text', 'html', 'lcov'],
      thresholds: {
        statements: MINIMUM_COVERAGE,
        branches: MINIMUM_COVERAGE,
        functions: MINIMUM_COVERAGE,
        lines: MINIMUM_COVERAGE,
      },
    },
  },
})
