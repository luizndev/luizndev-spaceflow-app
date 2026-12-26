import { handleRoute } from '@/server/http/handle-route'
import { readDataAndFile } from '@/server/http/read-body'
import { createSessionToken, SESSION_COOKIE } from '@/server/auth/session-token'
import { buildContentSecurityPolicy } from '@/server/security/content-security-policy'
import { getClientAddress } from '@/server/security/request-guard'
import {
  createMemoryCounter,
  createRateLimiter,
  RATE_LIMITS,
  withFallback,
} from '@/server/security/rate-limiter'
import { isTrustedOrigin } from '@/server/security/request-origin'

const APP_URL = 'https://spaceflow.test'
const createRequest = (headers: Record<string, string> = {}, method = 'POST') =>
  new Request(`${APP_URL}/api/x`, { method, headers })

beforeEach(() => {
  vi.stubEnv('APP_URL', APP_URL)
  vi.stubEnv('REDIS_URL', '')
  vi.stubEnv('SESSION_SECRET', 'segredo-de-teste-com-mais-de-32-caracteres')
})
afterEach(() => vi.unstubAllEnvs())

describe('origem do pedido', () => {
  it.each([
    [
      'a própria página',
      { origin: APP_URL, 'sec-fetch-site': 'same-origin' },
      true,
    ],
    ['um cliente que não é navegador', {}, true],
    [
      'o mesmo endereço por outro nome',
      { origin: 'http://10.0.0.5:3000', host: '10.0.0.5:3000' },
      true,
    ],
    ['outro site', { origin: 'https://evil.test' }, false],
    [
      'um subdomínio',
      { origin: 'https://outro.spaceflow.test', 'sec-fetch-site': 'same-site' },
      false,
    ],
    ['um site sem Origin', { 'sec-fetch-site': 'cross-site' }, false],
    ['uma origem opaca', { origin: 'null' }, false],
  ])('%s', (_, headers, expected) => {
    expect(isTrustedOrigin(createRequest(headers), APP_URL)).toBe(expected)
  })

  it('a rota recusa a mudança vinda de outro site e não executa nada', async () => {
    const handler = vi.fn(async () => new Response('ok'))
    const context = { params: Promise.resolve({}) }
    const evil = { origin: 'https://evil.test' }
    expect(
      (await handleRoute(handler)(createRequest(evil), context)).status,
    ).toBe(403)
    expect(handler).not.toHaveBeenCalled()
    expect(
      (await handleRoute(handler)(createRequest(evil, 'GET'), context)).status,
    ).toBe(200)
  })
})

describe('limite de requisições', () => {
  it('bloqueia o que passa do limite, separa as pessoas e libera no minuto seguinte', async () => {
    let now = 30_000
    const limiter = createRateLimiter(
      createMemoryCounter(() => now),
      () => now,
    )
    for (let index = 0; index < RATE_LIMITS.exportacao; index += 1)
      await limiter.consume('exportacao', 'ana')
    await expect(limiter.consume('exportacao', 'ana')).rejects.toMatchObject({
      status: 429,
      retryAfterInSeconds: 30,
    })
    await expect(limiter.consume('exportacao', 'bia')).resolves.toBeUndefined()
    await expect(limiter.consume('leitura', 'ana')).resolves.toBeUndefined()
    now = 60_000
    await expect(limiter.consume('exportacao', 'ana')).resolves.toBeUndefined()
  })

  it('sem o Redis, conta na memória', async () => {
    const broken = { hit: () => Promise.reject(new Error('fora')) }
    const counter = withFallback(broken, createMemoryCounter())
    expect([await counter.hit('a', 60), await counter.hit('a', 60)]).toEqual([
      1, 2,
    ])
  })

  it('a rota responde 429 com o tempo de espera, por pessoa e não por rede', async () => {
    const route = handleRoute(async () => new Response('ok'), {
      limit: 'exportacao',
    })
    const send = async (userId: string) => {
      const cookie = `tema=claro; ${SESSION_COOKIE}=${await createSessionToken(userId)}`
      return route(
        createRequest({ cookie, 'x-forwarded-for': '1.1.1.1' }, 'GET'),
        { params: Promise.resolve({}) },
      )
    }
    for (let index = 0; index < RATE_LIMITS.exportacao; index += 1)
      await send('ana')
    const blocked = await send('ana')
    expect(blocked.status).toBe(429)
    expect(Number(blocked.headers.get('Retry-After'))).toBeGreaterThan(0)
    expect((await send('bia')).status).toBe(200)
  })

  it('usa o endereço anotado pelo proxy mais próximo, não o que o cliente inventou', () => {
    expect(
      getClientAddress(
        createRequest({ 'x-forwarded-for': '9.9.9.9, 2.2.2.2' }),
      ),
    ).toBe('2.2.2.2')
    expect(getClientAddress(createRequest())).toBe('desconhecido')
  })
})

it('corpo grande demais é recusado antes de ler', async () => {
  const request = createRequest({ 'content-length': String(2 * 1024 * 1024) })
  await expect(
    readDataAndFile(request, { maxFileSize: 1024 }),
  ).rejects.toMatchObject({ status: 413 })
})

it('a política de conteúdo só libera o Google quando a medição está configurada', () => {
  const build = (hasAnalytics: boolean) =>
    buildContentSecurityPolicy({
      nonce: 'abc',
      hasAnalytics,
      isProduction: true,
    })
  expect(build(false)).not.toContain('google')
  expect(build(true)).toContain('https://*.google-analytics.com')
  expect(build(true)).toContain(
    "script-src 'self' 'nonce-abc' 'strict-dynamic'",
  )
  expect(build(true)).not.toContain('unsafe-eval')
  expect(build(false)).toContain("frame-ancestors 'none'")
})
