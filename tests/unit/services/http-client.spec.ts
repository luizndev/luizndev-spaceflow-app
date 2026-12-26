import {
  ApiError,
  getFile,
  getJson,
  sendDataAndFile,
  sendJson,
} from '@/services/http-client'
import * as adminService from '@/services/admin.service'
import { logout } from '@/services/auth.service'
import { deleteAccount } from '@/services/profile.service'
import * as reservationService from '@/services/reservation.service'

const fetchMock = vi.fn<typeof fetch>()
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValueOnce(Response.json(body, { status }))
const lastCall = () => {
  const [path, options] = fetchMock.mock.lastCall ?? []
  return { path, method: options?.method, body: options?.body }
}

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockImplementation(async () => Response.json({}))
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

it('devolve o corpo e monta os parâmetros', async () => {
  respond({ ok: true })
  await expect(getJson('/api/x', { data: '2026-03-10' })).resolves.toEqual({
    ok: true,
  })
  expect(lastCall().path).toBe('/api/x?data=2026-03-10')
})

it('traz a mensagem e os campos recusados pelo servidor', async () => {
  respond({ message: 'Dados inválidos', fields: { nome: 'Preencha' } }, 400)
  const error = await sendJson('POST', '/api/x').catch(
    (reason: unknown) => reason,
  )
  expect(error).toBeInstanceOf(ApiError)
  expect(error).toMatchObject({
    message: 'Dados inválidos',
    fields: { nome: 'Preencha' },
  })
})

it('explica quando não há conexão ou a resposta não é do sistema', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
  await expect(getFile('/api/x')).rejects.toThrow('Não foi possível conectar')
  fetchMock.mockResolvedValueOnce(new Response('<html>', { status: 502 }))
  await expect(sendJson('POST', '/api/x')).rejects.toThrow(
    'Não foi possível conectar',
  )
})

it('envia os dados e o arquivo no mesmo formulário', async () => {
  const file = new File(['x'], 'a.pdf')
  await sendDataAndFile('POST', '/api/x', { a: 1 }, file)
  const body = lastCall().body as FormData
  expect(body.get('dados')).toBe('{"a":1}')
  expect(body.get('arquivo')).toBeInstanceOf(File)
})

it.each<[string, () => Promise<unknown>, string, string]>([
  [
    'excluir aviso',
    () => adminService.deleteNotice('a'),
    'DELETE',
    '/api/administracao/avisos/a',
  ],
  [
    'ligar o mural',
    () => adminService.setBoardActive(true),
    'PUT',
    '/api/administracao/mural',
  ],
  [
    'excluir comunicado',
    () => adminService.deleteAnnouncement('a'),
    'DELETE',
    '/api/administracao/comunicados/a',
  ],
  [
    'mudar o acesso',
    () => adminService.saveUserAccess('a', { role: 'EDITOR', formIds: [] }),
    'PUT',
    '/api/administracao/usuarios/a',
  ],
  [
    'excluir webhook',
    () => adminService.deleteWebhook('a'),
    'DELETE',
    '/api/administracao/webhooks/a',
  ],
  [
    'testar webhook',
    () => adminService.testWebhook('a'),
    'POST',
    '/api/administracao/webhooks/a/teste',
  ],
  [
    'reenviar',
    () => adminService.resendDelivery('a', 'b'),
    'POST',
    '/api/administracao/webhooks/a/entregas/b',
  ],
  [
    'mudar o status',
    () => reservationService.changeReservationStatus('IT-1', 'CONFIRMADO'),
    'PATCH',
    '/api/pedidos/IT-1',
  ],
  ['sair', logout, 'POST', '/api/auth/logout'],
  ['excluir a conta', deleteAccount, 'DELETE', '/api/perfil'],
])('%s', async (_, call, method, path) => {
  await call()
  expect(lastCall()).toMatchObject({ method, path })
})
