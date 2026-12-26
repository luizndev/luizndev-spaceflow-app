import {
  DEFAULT_INVITE,
  SAMPLE_INVITE_VALUES,
} from '@/constants/invite.constants'
import { fillTemplate } from '@/modules/calendar/invite-template'
import { inviteSchema } from '@/schemas/invite.schema'

it('troca as chaves pelos valores, com ou sem espaço, e só uma vez', () => {
  const values = { ...SAMPLE_INVITE_VALUES, espaco: '{{codigo}}' }
  expect(fillTemplate('{{ espaco }} - {{codigo}}', values)).toBe(
    '{{codigo}} - IT-42',
  )
  expect(fillTemplate('{{nada}} {codigo}', values)).toBe('{{nada}} {codigo}')
})

it('o texto padrão é válido e usa só chaves que existem', () => {
  expect(
    inviteSchema.safeParse({ isActive: true, ...DEFAULT_INVITE }).success,
  ).toBe(true)
  expect(
    fillTemplate(DEFAULT_INVITE.description, SAMPLE_INVITE_VALUES),
  ).not.toContain('{{')
})

it.each([
  ['título vazio', { title: ' ' }, 'Campo obrigatório'],
  ['título longo', { title: 'a'.repeat(151) }, 'Use até 150 caracteres'],
  [
    'chave errada',
    { description: 'Oi {{fulano}}' },
    'A chave {{fulano}} não existe',
  ],
  ['chave vazia', { title: '{{}}' }, 'A chave {{}} não existe'],
])('recusa %s', (_, changes, message) => {
  const result = inviteSchema.safeParse({
    isActive: true,
    ...DEFAULT_INVITE,
    ...changes,
  })
  expect(result.error?.issues[0].message).toBe(message)
})
