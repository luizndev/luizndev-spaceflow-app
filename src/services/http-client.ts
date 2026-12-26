import type { FieldErrors } from '@/domain/validation/field-errors'

export class ApiError extends Error {
  readonly fields: FieldErrors

  constructor(message: string, fields: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.fields = fields
  }
}

interface ErrorBody {
  message?: string
  fields?: FieldErrors
}

const CONNECTION_ERROR =
  'Não foi possível conectar ao servidor. Tente novamente.'

async function send(path: string, options?: RequestInit) {
  try {
    return await fetch(path, options)
  } catch {
    throw new ApiError(CONNECTION_ERROR)
  }
}

const readJson = async <T>(response: Response): Promise<T> =>
  response.json().catch(() => ({}))

async function requestResponse(path: string, options?: RequestInit) {
  const response = await send(path, options)
  if (response.ok) return response
  const body = await readJson<ErrorBody>(response)
  throw new ApiError(body.message ?? CONNECTION_ERROR, body.fields)
}

const request = async <T>(path: string, options?: RequestInit) =>
  readJson<T>(await requestResponse(path, options))

export const getFile = async (path: string) =>
  (await requestResponse(path)).blob()

export const getJson = <T>(path: string, params?: Record<string, string>) =>
  request<T>(`${path}?${new URLSearchParams(params)}`)

export const sendJson = <T = unknown>(
  method: string,
  path: string,
  data: object = {},
) =>
  request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const postJson = <T = unknown>(path: string, data?: object) =>
  sendJson<T>('POST', path, data)

export function sendDataAndFile<T = unknown>(
  method: string,
  path: string,
  data: object,
  file?: File | null,
  headers?: Record<string, string>,
) {
  const body = new FormData()
  body.append('dados', JSON.stringify(data))
  if (file) body.append('arquivo', file)
  return request<T>(path, { method, body, headers })
}
