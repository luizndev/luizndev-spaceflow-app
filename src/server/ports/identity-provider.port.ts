import type { StoredFile } from './stored-file.port'

export interface AuthorizationRequest {
  state: string
  nonce: string
  codeChallenge: string
}

export interface LoginCallback {
  code: string
  codeVerifier: string
  nonce: string
}

export interface VerifiedSession {
  accessToken: string
  tenantId: string
  objectId: string
}

export interface MicrosoftProfile {
  displayName?: string | null
  userPrincipalName: string
  mail?: string | null
  givenName?: string | null
  jobTitle?: string | null
}

export interface IdentityProvider {
  getAuthorizationUrl(request: AuthorizationRequest): string
  exchangeCode(callback: LoginCallback): Promise<VerifiedSession>
  fetchProfile(accessToken: string): Promise<MicrosoftProfile>
  fetchPhoto(accessToken: string): Promise<StoredFile | null | undefined>
}
