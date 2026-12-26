import { createSessionToken, SESSION_COOKIE } from '@/server/auth/session-token'
import type { SessionUser } from '@/types/user.types'
import { getRedis } from '@/server/cache/redis'
import { container } from '@/server/container'
import { RATE_LIMITS } from '@/server/security/rate-limiter'
import { GET as getPdf } from '@/app/api/pedidos/pdf/route'
import { changeReservationStatusAction } from '@/actions/reservations/change-reservation-status.action'
import { deleteAccountAction } from '@/actions/profile/delete-account.action'
import { GET as exportData } from '@/app/api/perfil/dados/route'
import { createReservationAction } from '@/actions/reservations/create-reservation.action'
import * as admin from '@/services/admin.service'
import { equipamentoInput } from '../support/reservation-inputs'
import { createPerson } from './support/people'

const jar = vi.hoisted(() => new Map<string, string>())
const requestHeaders = vi.hoisted(() => new Map<string, string>())
vi.mock('next/headers', () => ({
  headers: async () =>
    new Headers({
      origin: 'http://localhost:3000',
      cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; '),
      ...Object.fromEntries(requestHeaders),
    }),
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

const sendOrder = (key: string | null = null) =>
  createReservationAction('equipamento', equipamentoInput({ data }), key)
const EXPIRED = {
  success: false,
  message: 'Sua sessão expirou. Entre novamente.',
}

beforeEach(() => {
  jar.clear()
  requestHeaders.clear()
})

it('sem sessão, nada responde', async () => {
  expect(await sendOrder()).toMatchObject(EXPIRED)
  expect(
    (await exportData(createRequest('/api/perfil/dados'), NO_PARAMS)).status,
  ).toBe(401)
  jar.set(SESSION_COOKIE, 'token.falso.assinado')
  expect(await sendOrder()).toMatchObject(EXPIRED)
})

it('cria o pedido pela API, e outro site não consegue usar a sessão', async () => {
  const person = await createPerson()
  await signIn(person)
  requestHeaders.set('origin', 'https://evil.test')
  expect(await sendOrder()).toMatchObject({ message: 'Origem não permitida' })
  requestHeaders.clear()
  expect(await container.reservations.listByUser(person.id)).toEqual([])
  expect(await sendOrder('chave-da-api-000001')).toEqual({
    success: true,
    data: { token: expect.stringMatching(/^EQP-\d+$/) },
  })
  expect(await sendOrder('curta')).toMatchObject({ success: false })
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
  expect(
    await changeReservationStatusAction(token, 'CONFIRMADO'),
  ).toMatchObject({ success: false, message: 'Pedido não encontrado' })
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
  expect(await deleteAccountAction()).toMatchObject({ success: true })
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

const ADMIN_ONLY: [string, () => Promise<unknown>][] = [
  ['ligar o mural', () => admin.setBoardActive(false)],
  ['criar aviso', () => admin.saveNotice(null, {} as never)],
  ['editar aviso', () => admin.saveNotice('x', {} as never)],
  ['excluir aviso', () => admin.deleteNotice('x')],
  ['excluir comunicado', () => admin.deleteAnnouncement('x')],
  ['criar formulário', () => admin.saveForm(null, {} as never)],
  ['editar formulário', () => admin.saveForm('laboratorio', {} as never)],
  ['mudar acesso', () => admin.saveUserAccess('x', {} as never)],
  ['criar webhook', () => admin.saveWebhook(null, {} as never)],
  ['editar webhook', () => admin.saveWebhook('x', {} as never)],
  ['excluir webhook', () => admin.deleteWebhook('x')],
  ['testar webhook', () => admin.testWebhook('x')],
  ['ver entregas', () => admin.fetchDeliveries('x')],
  ['reenviar entrega', () => admin.resendDelivery('x', 'y')],
  ['ver fotos', () => admin.fetchUploadedPhotos()],
  ['enviar foto', () => admin.uploadPhoto(new File(['x'], 'a.png'))],
]

it.each(ADMIN_ONLY)('só a administração pode %s', async (_, call) => {
  await signIn(await createPerson('Edu', 'EDITOR', ['laboratorio']))
  await expect(call()).rejects.toThrow('Só a administração pode fazer isso.')
})

it('um identificador que não é texto é recusado antes de chegar ao banco', async () => {
  await signIn(await createPerson('Chefe', 'ADMIN'))
  await expect(admin.deleteNotice({ not: '' } as never)).rejects.toThrow(
    'Requisição inválida',
  )
  await expect(admin.deleteNotice("x' OR 1=1")).rejects.toThrow(
    'Requisição inválida',
  )
})
