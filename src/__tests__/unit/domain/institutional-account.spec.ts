import { isInstitutionalAccount } from '@/modules/auth/institutional-account'

it.each(['ana@kroton.com.br', 'Ana@COGNA.com.br'])('aceita %s', (account) => {
  expect(isInstitutionalAccount(account)).toBe(true)
})

it.each([
  'ana@gmail.com',
  'ana@kroton.com.br.evil.com',
  'ana@fakekroton.com.br',
  'ana_kroton.com.br#EXT#@evil.onmicrosoft.com',
  '',
  undefined,
])('recusa %s', (account) => {
  expect(isInstitutionalAccount(account)).toBe(false)
})
