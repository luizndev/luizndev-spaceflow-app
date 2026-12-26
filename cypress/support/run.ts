import { type ChildProcess, spawn, spawnSync } from 'node:child_process'
import cypress from 'cypress'
import {
  E2E_ENV,
  E2E_PORT,
  E2E_URL,
  FAKE_MICROSOFT_URL,
} from '../../src/__tests__/support/e2e-server.ts'
import {
  E2E_SERVICES,
  resetServices,
} from '../../src/__tests__/support/test-services.ts'

const STARTUP_ATTEMPTS = 120
const NEXT = 'node_modules/next/dist/bin/next'
const env = { ...process.env, ...E2E_ENV }
const servers: ChildProcess[] = []

function start(...args: string[]) {
  const server = spawn(process.execPath, args, { env, stdio: 'inherit' })
  servers.push(server)
}

async function waitFor(url: string) {
  for (let attempt = 0; attempt < STARTUP_ATTEMPTS; attempt += 1) {
    const response = await fetch(url).catch(() => null)
    if (response?.ok) return
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error(`${url} não respondeu`)
}

async function isTaken(url: string) {
  return (await fetch(url).catch(() => null)) !== null
}

async function run() {
  for (const url of [E2E_URL, FAKE_MICROSOFT_URL])
    if (await isTaken(url)) throw new Error(`Já existe algo rodando em ${url}`)

  resetServices(E2E_SERVICES)
  const build = spawnSync(process.execPath, [NEXT, 'build'], {
    env,
    stdio: 'inherit',
  })
  if (build.status !== 0) throw new Error('O build falhou')

  start('src/__tests__/e2e/support/fake-microsoft.ts')
  start(NEXT, 'start', '-p', String(E2E_PORT))
  await Promise.all([waitFor(FAKE_MICROSOFT_URL), waitFor(`${E2E_URL}/api`)])

  const browser = process.env.CYPRESS_BROWSER || 'chrome'
  if (process.argv.includes('--abrir')) {
    await cypress.open({ browser, testingType: 'e2e' })
    return 0
  }
  const result = await cypress.run({ browser, testingType: 'e2e' })
  return 'totalFailed' in result ? result.totalFailed : 1
}

try {
  process.exitCode = (await run()) === 0 ? 0 : 1
} catch (error) {
  console.error(error)
  process.exitCode = 1
} finally {
  servers.forEach((server) => server.kill())
}
