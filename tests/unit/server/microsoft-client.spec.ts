import {
  type CryptoKey,
  exportJWK,
  generateKeyPair,
  type GenerateKeyPairResult,
  type JWK,
  SignJWT,
} from 'jose'
import { createMicrosoftClient } from '@/server/microsoft/microsoft-client'

const TENANT = '11111111-1111-1111-1111-111111111111'
const LOGIN = 'https://login.test'
const GRAPH = 'https://graph.test'
let keys: GenerateKeyPairResult
let otherKeys: GenerateKeyPairResult
let jwk: JWK

beforeAll(async () => {
  keys = await generateKeyPair('RS256')
  otherKeys = await generateKeyPair('RS256')
  jwk = { ...(await exportJWK(keys.publicKey)), kid: 'k1', alg: 'RS256' }
})

interface TokenOptions {
  claims?: Record<string, string>
  issuer?: string
  audience?: string
  key?: CryptoKey
}

function idToken({
  claims,
  issuer = `${LOGIN}/${TENANT}/v2.0`,
  audience = 'app',
  key = keys.privateKey,
}: TokenOptions = {}) {
  return new SignJWT({ tid: TENANT, oid: 'o1', nonce: 'n1', ...claims })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime('5m')
    .sign(key)
}

function setup(responses: Record<string, () => Response>) {
  const fetch = vi.fn(async (url: string | URL | Request) => {
    const path = Object.keys(responses).find((key) =>
      String(url).includes(key),
    )!
    return responses[path]()
  })
  const client = createMicrosoftClient({
    clientId: 'app',
    clientSecret: 'segredo',
    tenant: TENANT,
    redirectUri: 'http://localhost:3000/api/auth/microsoft/callback',
    loginUrl: LOGIN,
    graphUrl: GRAPH,
    fetch,
  })
  return { client, fetch }
}

const exchangeWith = (token: string) =>
  setup({
    '/token': () => Response.json({ access_token: 'at', id_token: token }),
    '/keys': () => Response.json({ keys: [jwk] }),
  }).client.exchangeCode({ code: 'c', codeVerifier: 'v', nonce: 'n1' })

it('monta o endereço de login com PKCE, state e nonce', () => {
  const url = new URL(
    setup({}).client.getAuthorizationUrl({
      state: 's',
      nonce: 'n',
      codeChallenge: 'cc',
    }),
  )
  expect(url.pathname).toBe(`/${TENANT}/oauth2/v2.0/authorize`)
  expect(Object.fromEntries(url.searchParams)).toMatchObject({
    client_id: 'app',
    response_type: 'code',
    state: 's',
    nonce: 'n',
    code_challenge: 'cc',
    code_challenge_method: 'S256',
  })
})

it('aceita um token válido', async () => {
  await expect(exchangeWith(await idToken())).resolves.toEqual({
    accessToken: 'at',
    tenantId: TENANT,
    objectId: 'o1',
  })
})

it('recusa token com assinatura, destinatário, emissor, nonce ou organização errados', async () => {
  const invalid: TokenOptions[] = [
    { key: otherKeys.privateKey },
    { audience: 'outro-app' },
    { issuer: 'https://evil.test/v2.0' },
    { claims: { nonce: 'outro' } },
    { claims: { tid: 'outra' }, issuer: `${LOGIN}/outra/v2.0` },
  ]
  for (const options of invalid) {
    await expect(exchangeWith(await idToken(options))).rejects.toThrow()
  }
})

it('devolve nulo quando a conta não tem foto e ignora formato perigoso', async () => {
  const none = setup({ '/photo': () => new Response(null, { status: 404 }) })
  await expect(none.client.fetchPhoto('at')).resolves.toBeNull()
  const svg = setup({
    '/photo': () =>
      new Response('<svg/>', { headers: { 'content-type': 'image/svg+xml' } }),
  })
  await expect(svg.client.fetchPhoto('at')).resolves.toBeNull()
})
