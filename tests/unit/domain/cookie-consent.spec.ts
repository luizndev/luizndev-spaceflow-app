import {
  isAnalyticsCookie,
  parseConsent,
  serializeConsent,
  toTrackedPath,
} from '@/domain/privacy/cookie-consent'

it('lê a própria escolha e pergunta de novo quando a política muda ou o valor é estranho', () => {
  expect(parseConsent(serializeConsent('aceito'))).toBe('aceito')
  expect(parseConsent(serializeConsent('recusado'))).toBe('recusado')
  for (const value of [undefined, '', 'aceito', 'aceito.0', 'talvez.1'])
    expect(parseConsent(value)).toBeNull()
})

it('reconhece só os cookies do Google Analytics', () => {
  expect(
    ['_ga', '_ga_ABC', '_gato', 'portal_session'].filter(isAnalyticsCookie),
  ).toEqual(['_ga', '_ga_ABC'])
})

it('não mede o código que fica no endereço', () => {
  expect(toTrackedPath('/chat/segredo')).toBe('/chat')
  expect(toTrackedPath('/dashboard')).toBe('/dashboard')
})
