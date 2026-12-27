import { env } from '@/server/config/env'

afterEach(() => vi.unstubAllEnvs())

it('lê os domínios do login com espaço, maiúscula ou arroba', () => {
  vi.stubEnv('LOGIN_DOMAINS', ' @Empresa.com.br, filial.com.br,')
  expect(env.loginDomains).toEqual(['empresa.com.br', 'filial.com.br'])
})

it.each([
  ['', false],
  ['empresa.com.br', true],
])('com LOGIN_DOMAINS "%s", login configurado: %s', (domains, expected) => {
  vi.stubEnv('MICROSOFT_CLIENT_ID', 'id')
  vi.stubEnv('MICROSOFT_CLIENT_SECRET', 'segredo')
  vi.stubEnv('LOGIN_DOMAINS', domains)
  expect(env.microsoft.isConfigured).toBe(expected)
})
