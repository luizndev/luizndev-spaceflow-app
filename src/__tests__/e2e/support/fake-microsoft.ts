import { createHash, randomUUID } from 'node:crypto'
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

export const FAKE_MICROSOFT_PORT = 3201
export const FAKE_MICROSOFT_URL = `http://localhost:${FAKE_MICROSOFT_PORT}`
const TENANT = '11111111-1111-1111-1111-111111111111'
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

const { publicKey, privateKey } = await generateKeyPair('RS256')
const jwk = { ...(await exportJWK(publicKey)), kid: 'fake', alg: 'RS256' }
const codes = new Map<
  string | null,
  { account: string; query: URLSearchParams }
>()

interface CalendarEvent {
  id: string
  organizer: string
  isCancelled: boolean
}
const APP_TOKEN = 'token-do-aplicativo'
const events: CalendarEvent[] = []
const emails: object[] = []

const readText = async (request: IncomingMessage) => {
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk)
  return Buffer.concat(chunks).toString()
}
const readBody = async (request: IncomingMessage) =>
  new URLSearchParams(await readText(request))
const json = (response: ServerResponse, body: object, status = 200) =>
  response
    .writeHead(status, { 'Content-Type': 'application/json' })
    .end(JSON.stringify(body))

const showLogin = (response: ServerResponse) =>
  response
    .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    .end(
      '<form method="post"><input name="account" aria-label="Conta"><button>Avançar</button></form>',
    )

async function submitLogin(
  request: IncomingMessage,
  response: ServerResponse,
  query: URLSearchParams,
) {
  const code = randomUUID()
  codes.set(code, {
    account: (await readBody(request)).get('account') ?? '',
    query,
  })
  const location = `${query.get('redirect_uri')}?${new URLSearchParams({ code, state: query.get('state') ?? '' })}`
  response.writeHead(302, { Location: location }).end()
}

async function issueToken(request: IncomingMessage, response: ServerResponse) {
  const body = await readBody(request)
  if (body.get('grant_type') === 'client_credentials')
    return json(response, { access_token: APP_TOKEN, expires_in: 3600 })
  const login = codes.get(body.get('code'))
  codes.delete(body.get('code'))
  const challenge = createHash('sha256')
    .update(body.get('code_verifier') ?? '')
    .digest('base64url')
  if (!login || challenge !== login.query.get('code_challenge')) {
    return json(response, { error_description: 'código ou PKCE inválido' }, 400)
  }

  const idToken = await new SignJWT({
    tid: TENANT,
    oid: login.account,
    nonce: login.query.get('nonce'),
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'fake' })
    .setIssuer(`${FAKE_MICROSOFT_URL}/${TENANT}/v2.0`)
    .setAudience(login.query.get('client_id') ?? '')
    .setExpirationTime('5m')
    .sign(privateKey)
  return json(response, { access_token: login.account, id_token: idToken })
}

function sendProfile(request: IncomingMessage, response: ServerResponse) {
  const account = (request.headers.authorization ?? '').replace('Bearer ', '')
  const name = account.split('.')[0]
  const givenName = name[0].toUpperCase() + name.slice(1)
  return json(response, {
    displayName: `${givenName} Souza`,
    givenName,
    surname: 'Souza',
    mail: account,
    userPrincipalName: account,
    jobTitle: 'Docente',
    businessPhones: ['73 3333-0000'],
  })
}

async function receiveEmail(
  request: IncomingMessage,
  response: ServerResponse,
) {
  emails.push(JSON.parse(await readText(request)))
  return json(response, { id: randomUUID() })
}

async function changeCalendar(
  request: IncomingMessage,
  response: ServerResponse,
  [organizer, id]: (string | undefined)[],
) {
  if (request.headers.authorization !== `Bearer ${APP_TOKEN}`)
    return response.writeHead(401).end()
  if (id) {
    const event = events.find((item) => item.id === id)
    if (event) event.isCancelled = true
    return response.writeHead(event ? 202 : 404).end()
  }
  const event = {
    ...JSON.parse(await readText(request)),
    id: randomUUID(),
    organizer: decodeURIComponent(organizer ?? ''),
    isCancelled: false,
  }
  events.push(event)
  return json(response, event, 201)
}

createServer(async (request, response) => {
  const { pathname, searchParams } = new URL(
    request.url ?? '/',
    FAKE_MICROSOFT_URL,
  )
  if (pathname.endsWith('/authorize')) {
    return request.method === 'POST'
      ? submitLogin(request, response, searchParams)
      : showLogin(response)
  }
  if (pathname.endsWith('/token')) return issueToken(request, response)
  if (pathname.endsWith('/keys')) return json(response, { keys: [jwk] })
  if (pathname === '/v1.0/me') return sendProfile(request, response)
  if (pathname === '/v1.0/me/photo/$value') {
    return response.writeHead(200, { 'Content-Type': 'image/png' }).end(PIXEL)
  }
  if (pathname === '/eventos') return json(response, events)
  if (pathname === '/emails')
    return request.method === 'POST'
      ? receiveEmail(request, response)
      : json(response, emails)
  const calendar =
    /^\/v1\.0\/users\/([^/]+)\/events(?:\/([^/]+)\/cancel)?$/.exec(pathname)
  if (calendar) return changeCalendar(request, response, calendar.slice(1))
  return response.writeHead(pathname === '/' ? 200 : 404).end()
}).listen(FAKE_MICROSOFT_PORT)
