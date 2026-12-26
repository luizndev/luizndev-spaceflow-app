import { createSessionToken, SESSION_COOKIE } from '@/server/auth/session-token'
import type { SessionUser } from '@/domain/auth/user.types'
import { getRedis } from '@/server/cache/redis'
import { container } from '@/server/container'
import { RATE_LIMITS } from '@/server/security/rate-limiter'
import { GET as getPdf } from '@/app/api/pedidos/pdf/route'
import { PATCH as changeStatus } from '@/app/api/pedidos/[token]/route'
import { DELETE as deleteAccount } from '@/app/api/perfil/route'
import { GET as exportData } from '@/app/api/perfil/dados/route'
import { POST as createReservation } from '@/app/api/reservas/[formId]/route'
import { PUT as setBoard } from '@/app/api/administracao/mural/route'
import { equipamentoInput } from '../support/reservation-inputs'
import { createPerson } from './support/people'

const jar = vi.hoisted(() => new Map<string, string>())
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name) } : undefined,
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}))

const APP_URL = 'http://localhost:3000'
const data = `${new Date().getUTCFullYear() + 1}-06-15`

const signIn = async (user: SessionUser) =>
  jar.set(SESSION_COOKIE, await createSessionToken(user.id))
const createRequest = (path: string, options: RequestInit = {}) =>
  new Request(`${APP_URL}${path}`, {
    ...options,
    headers: {
      origin: APP_URL,
      cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; '),
      ...options.headers,
    },
  })
const context = <T extends object>(params: T) => ({
  params: Promise.resolve(params),
})
const NO_PARAMS = context({} as Record<string, never>)

function sendOrder(headers: Record<string, string> = {}) {
  const body = new FormData()
  body.set('dados', JSON.stringify(equipamentoInput({ data })))
  return createReservation(
    createRequest('/api/reservas/equipamento', {
      method: 'POST',
      body,
      headers,
    }),
    context({ formId: 'equipamento' }),
  )
}

beforeEach(() => jar.clear())

it('sem sessão, nada responde', async () => {
  expect((await sendOrder()).status).toBe(401)
  expect(
    (await exportData(createRequest('/api/perfil/dados'), NO_PARAMS)).status,
  ).toBe(401)
  jar.set(SESSION_COOKIE, 'token.falso.assinado')
  expect((await sendOrder()).status).toBe(401)
})

it('cria o pedido pela API, e outro site não consegue usar a sessão', async () => {
  const person = await createPerson()
  await signIn(person)
  expect((await sendOrder({ origin: 'https://evil.test' })).status).toBe(403)
  expect(await container.reservations.listByUser(person.id)).toEqual([])
  const response = await sendOrder({ 'idempotency-key': 'chave-da-api-000001' })
  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({
    token: expect.stringMatching(/^EQP-\d+$/),
  })
  expect((await sendOrder({ 'idempotency-key': 'curta' })).status).toBe(400)
})

it('professor não muda status, não mexe na administração nem baixa pedido dos outros', async () => {
  const [ana, bia] = await Promise.all([
    createPerson('Ana'),
    createPerson('Bia'),
  ])
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ data }),
    ana,
  )
  await signIn(bia)
  const json = (method: string, body: object) => ({
    method,
    body: JSON.stringify(body),
  })
  const status = await changeStatus(
    createRequest(
      `/api/pedidos/${token}`,
      json('PATCH', { status: 'CONFIRMADO' }),
    ),
    context({ token }),
  )
  expect(status.status).toBe(404)
  const board = await setBoard(
    createRequest('/api/administracao/mural', json('PUT', { isActive: false })),
    NO_PARAMS,
  )
  expect(board.status).toBe(403)
  const path = `/api/pedidos/pdf?codigo=${token}`
  expect((await getPdf(createRequest(path), NO_PARAMS)).ok).toBe(false)
  await signIn(ana)
  const pdf = await getPdf(createRequest(path), NO_PARAMS)
  expect(pdf.headers.get('content-type')).toBe('application/pdf')
})

it('baixa os próprios dados e depois exclui a conta, encerrando a sessão', async () => {
  const person = await createPerson()
  await signIn(person)
  const file = await exportData(createRequest('/api/perfil/dados'), NO_PARAMS)
  expect(file.headers.get('content-disposition')).toContain('attachment')
  expect(await file.json()).toMatchObject({ conta: { email: person.email } })
  expect(
    (
      await deleteAccount(
        createRequest('/api/perfil', { method: 'DELETE' }),
        NO_PARAMS,
      )
    ).status,
  ).toBe(204)
  expect(jar.has(SESSION_COOKIE)).toBe(false)
  expect(await container.users.findById(person.id)).toBeNull()
})

it('o limite por minuto é contado no Redis, com validade', async () => {
  const redis = getRedis()
  await vi.waitFor(() => expect(redis?.status).toBe('ready'))
  const person = await createPerson()
  await signIn(person)
  const statuses: number[] = []
  for (let index = 0; index < RATE_LIMITS.exportacao * 2 + 1; index += 1) {
    statuses.push(
      (await exportData(createRequest('/api/perfil/dados'), NO_PARAMS)).status,
    )
  }
  expect(statuses.at(-1)).toBe(429)
  const [key] =
    (await redis?.keys(`spaceflow:limite:exportacao:pessoa:${person.id}:*`)) ??
    []
  expect(await redis?.ttl(key)).toBeGreaterThan(0)
})
