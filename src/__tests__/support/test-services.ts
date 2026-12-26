import { execSync } from 'node:child_process'

export interface TestServices {
  databaseUrl: string
  redisUrl: string
}

const createServices = (database: string, redisIndex: number) => ({
  database,
  redisIndex,
  databaseUrl: `postgresql://portal:portal@localhost:55432/${database}`,
  redisUrl: `redis://localhost:56379/${redisIndex}`,
})

export const E2E_SERVICES = createServices('portal_reservas_test', 1)
export const INTEGRATION_SERVICES = createServices(
  'portal_reservas_integracao',
  2,
)

export function resetServices({
  database,
  redisIndex,
  databaseUrl,
}: ReturnType<typeof createServices>) {
  execSync(
    `docker compose exec -T db psql -U portal -d postgres -c "DROP DATABASE IF EXISTS ${database} WITH (FORCE)" -c "CREATE DATABASE ${database}"`,
  )
  execSync(`docker compose exec -T redis redis-cli -n ${redisIndex} FLUSHDB`)
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: databaseUrl },
  })
}
