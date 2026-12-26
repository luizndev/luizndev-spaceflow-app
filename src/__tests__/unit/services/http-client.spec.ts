import {
  ApiError,
  getFile,
  getJson,
  sendDataAndFile,
  sendJson,
} from '@/services/http-client'
import { callAction } from '@/services/call-action'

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

describe('server actions', () => {
  it('devolve o dado quando dá certo', async () => {
    await expect(
      callAction(Promise.resolve({ success: true, data: 'IT-1' })),
    ).resolves.toBe('IT-1')
  })

  it('traz a mensagem e os campos recusados', async () => {
    const error = await callAction(
      Promise.resolve({
        success: false,
        message: 'Dados inválidos',
        fields: { nome: 'Preencha' },
      }),
    ).catch((reason: unknown) => reason)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      message: 'Dados inválidos',
      fields: { nome: 'Preencha' },
    })
  })

  it('explica quando a chamada não chega ao servidor', async () => {
    await expect(
      callAction(Promise.reject(new TypeError('Failed to fetch'))),
    ).rejects.toThrow('Não foi possível conectar')
    await expect(
      callAction(Promise.resolve(undefined as never)),
    ).rejects.toThrow('Não foi possível conectar')
  })
})
