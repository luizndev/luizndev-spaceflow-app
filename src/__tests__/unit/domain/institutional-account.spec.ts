import { isInstitutionalAccount } from '@/modules/auth/institutional-account'

const DOMAINS = ['empresa.com.br', 'filial.com.br']

it.each(['ana@empresa.com.br', 'Ana@FILIAL.com.br'])('aceita %s', (account) => {
  expect(isInstitutionalAccount(account, DOMAINS)).toBe(true)
})

it.each([
  'ana@gmail.com',
  'ana@empresa.com.br.evil.com',
  'ana@fakeempresa.com.br',
  'ana_empresa.com.br#EXT#@evil.onmicrosoft.com',
  '',
  undefined,
])('recusa %s', (account) => {
  expect(isInstitutionalAccount(account, DOMAINS)).toBe(false)
})

it('sem domínios definidos, ninguém entra', () => {
  expect(isInstitutionalAccount('ana@empresa.com.br', [])).toBe(false)
})
