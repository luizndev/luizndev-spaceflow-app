import type {
  IdentityProvider,
  LoginCallback,
  MicrosoftProfile,
} from '@/server/ports/identity-provider.port'
import { createRemoteJWKSet, customFetch, jwtVerify } from 'jose'

const SCOPES = 'openid profile email User.Read'
const TIMEOUT_IN_MS = 10_000
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/gif']
const PROFILE_FIELDS = [
  'displayName',
  'givenName',
  'mail',
  'userPrincipalName',
  'jobTitle',
]

const isTenantId = (tenant: string) =>
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(tenant)

interface MicrosoftOptions {
  clientId: string
  clientSecret: string
  tenant: string
  redirectUri: string
  loginUrl: string
  graphUrl: string
  fetch?: typeof globalThis.fetch
}

export function createMicrosoftClient({
  clientId,
  clientSecret,
  tenant,
  redirectUri,
  loginUrl,
  graphUrl,
  fetch = globalThis.fetch,
}: MicrosoftOptions): IdentityProvider {
  const authority = `${loginUrl}/${tenant}`
  const keys = createRemoteJWKSet(new URL(`${authority}/discovery/v2.0/keys`), {
    [customFetch]: fetch,
  })

  const request = (url: string, options?: RequestInit) =>
    fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_IN_MS) })
  const requestGraph = (path: string, accessToken: string) =>
    request(`${graphUrl}/v1.0${path}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })

  const getAuthorizationUrl: IdentityProvider['getAuthorizationUrl'] = ({
    state,
    nonce,
    codeChallenge,
  }) => {
    const parameters = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      response_mode: 'query',
      redirect_uri: redirectUri,
      scope: SCOPES,
      prompt: 'select_account',
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    })
    return `${authority}/oauth2/v2.0/authorize?${parameters}`
  }

  async function verifyIdToken(idToken: string, nonce: string) {
    const { payload } = await jwtVerify(idToken, keys, {
      audience: clientId,
      algorithms: ['RS256'],
    })
    const isExpected =
      payload.nonce === nonce &&
      payload.oid &&
      payload.tid &&
      payload.iss === `${loginUrl}/${payload.tid}/v2.0` &&
      (!isTenantId(tenant) || payload.tid === tenant.toLowerCase())

    if (!isExpected) throw new Error('Token da Microsoft inválido')
    return { tenantId: String(payload.tid), objectId: String(payload.oid) }
  }

  async function exchangeCode({ code, codeVerifier, nonce }: LoginCallback) {
    const response = await request(`${authority}/oauth2/v2.0/token`, {
      method: 'POST',
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
        code,
        code_verifier: codeVerifier,
      }),
    })
    const body = await response.json()
    if (!response.ok)
      throw new Error(`Microsoft recusou o login: ${body.error_description}`)

    return {
      accessToken: body.access_token,
      ...(await verifyIdToken(body.id_token, nonce)),
    }
  }

  async function fetchProfile(accessToken: string): Promise<MicrosoftProfile> {
    const response = await requestGraph(
      `/me?$select=${PROFILE_FIELDS.join(',')}`,
      accessToken,
    )
    if (!response.ok)
      throw new Error(`Falha ao ler o perfil na Microsoft: ${response.status}`)
    return response.json()
  }

  async function fetchPhoto(accessToken: string) {
    try {
      const response = await requestGraph('/me/photo/$value', accessToken)
      if (response.status === 404) return null
      if (!response.ok) return undefined

      const contentType = response.headers.get('content-type')?.split(';')[0]
      if (!contentType || !PHOTO_TYPES.includes(contentType)) return null
      return {
        contentType,
        content: new Uint8Array(await response.arrayBuffer()),
      }
    } catch {
      return undefined
    }
  }

  return { getAuthorizationUrl, exchangeCode, fetchProfile, fetchPhoto }
}
