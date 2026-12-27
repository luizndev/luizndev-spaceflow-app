import { createHmac } from 'node:crypto'
import { lookup as resolve } from 'node:dns'
import http from 'node:http'
import https from 'node:https'
import { isIP, type LookupFunction } from 'node:net'
import type { WebhookClient } from '@/server/ports/webhook-gateway.port'
import { isPrivateAddress } from './private-network'

const TIMEOUT_IN_MS = 10_000
const BLOCKED = 'Endereço da rede interna bloqueado'
const CONNECTION_FAILED = 'Não foi possível conectar'
const ERRORS: Partial<Record<string, string>> = {
  ENOTFOUND: 'Endereço não encontrado',
  EAI_AGAIN: 'Endereço não encontrado',
  ECONNREFUSED: 'Ninguém respondeu nesse endereço',
  ECONNRESET: 'A conexão caiu',
}

export const sign = (secret: string, timestamp: string, body: string) =>
  `sha256=${createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')}`

const lookupPublic: LookupFunction = (hostname, options, callback) => {
  resolve(hostname, options, (error, address, family) => {
    if (error) return callback(error, address, family)
    const addresses = Array.isArray(address) ? address : [{ address }]
    if (addresses.some((item) => isPrivateAddress(item.address)))
      return callback(new Error(BLOCKED), address, family)
    callback(null, address, family)
  })
}

function describeFailure(error: unknown) {
  if (!(error instanceof Error)) return CONNECTION_FAILED
  if (['TimeoutError', 'AbortError'].includes(error.name))
    return 'Demorou mais de 10 segundos para responder'
  if (error.message === BLOCKED) return BLOCKED
  const code = 'code' in error ? String(error.code) : ''
  return ERRORS[code] ?? CONNECTION_FAILED
}

export function createWebhookClient({
  allowPrivateNetwork,
}: {
  allowPrivateNetwork: boolean
}): WebhookClient {
  function post(
    url: string,
    headers: http.OutgoingHttpHeaders,
    body: string,
  ): Promise<number> {
    const { protocol, hostname } = new URL(url)
    const host = hostname.replace(/^\[|\]$/g, '')
    if (!allowPrivateNetwork && isIP(host) && isPrivateAddress(host))
      return Promise.reject(new Error(BLOCKED))

    return new Promise((done, fail) => {
      const request = (protocol === 'https:' ? https : http).request(
        url,
        {
          method: 'POST',
          headers,
          agent: false,
          signal: AbortSignal.timeout(TIMEOUT_IN_MS),
          ...(!allowPrivateNetwork && { lookup: lookupPublic }),
        },
        (response) => {
          done(response.statusCode ?? 0)
          response.destroy()
        },
      )
      request.on('error', fail)
      request.end(body)
    })
  }

  return {
    async send({ url, secret }, { id, event, payload }) {
      const body = JSON.stringify({ id, ...payload })
      const timestamp = String(Math.floor(Date.now() / 1000))
      const headers = {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body),
        'User-Agent': 'SpaceFlow-Webhook',
        'X-SpaceFlow-Event': event,
        'X-SpaceFlow-Delivery': id,
        'X-SpaceFlow-Timestamp': timestamp,
        'X-SpaceFlow-Signature': sign(secret, timestamp, body),
      }
      try {
        const statusCode = await post(url, headers, body)
        const isOk = statusCode >= 200 && statusCode < 300
        return {
          statusCode,
          error: isOk ? '' : `O endereço respondeu ${statusCode}`,
        }
      } catch (error) {
        return { statusCode: null, error: describeFailure(error) }
      }
    },
  }
}
