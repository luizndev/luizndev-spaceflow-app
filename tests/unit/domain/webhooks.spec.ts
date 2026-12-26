import { AUDIT_ACTIONS } from '@/domain/audit/audit-actions.constants'
import {
  buildPayload,
  EVENT_GROUPS,
  isInterested,
  WEBHOOK_EVENTS,
} from '@/domain/webhooks/webhook-events'
import { webhookSchema } from '@/domain/webhooks/webhook.schema'

const VALID = {
  name: 'n8n',
  url: 'https://exemplo.com/gancho',
  scope: 'TODOS',
  allEvents: true,
  actions: [],
  isActive: true,
}
const event = {
  action: 'PEDIDO_STATUS' as const,
  actorId: 'edu',
  ownerId: 'ana',
}
const webhook = { actions: [], personId: null, isActive: true }

it('toda ação da auditoria tem um evento, sem nome repetido', () => {
  expect(Object.keys(WEBHOOK_EVENTS).sort()).toEqual(
    Object.keys(AUDIT_ACTIONS).sort(),
  )
  expect(new Set(Object.values(WEBHOOK_EVENTS)).size).toBe(
    Object.keys(WEBHOOK_EVENTS).length,
  )
  expect(EVENT_GROUPS.flatMap(({ events }) => events)).toHaveLength(
    Object.keys(WEBHOOK_EVENTS).length,
  )
  expect(EVENT_GROUPS.map(({ label }) => label)).not.toContain('undefined')
})

it.each([
  ['o sistema todo', {}, true],
  ['evento escolhido', { actions: ['PEDIDO_STATUS'] }, true],
  ['evento não escolhido', { actions: ['LOGIN'] }, false],
  ['desligado', { isActive: false }, false],
  ['quem fez a ação', { personId: 'edu' }, true],
  ['o dono do pedido', { personId: 'ana' }, true],
  ['outra pessoa', { personId: 'bia' }, false],
])('interesse: %s', (_, change, expected) => {
  expect(isInterested({ ...webhook, ...change }, event)).toBe(expected)
})

it('uma ação sem dono não dispara o webhook pessoal dos outros', () => {
  expect(
    isInterested(
      { ...webhook, personId: 'bia' },
      { action: 'LOGIN', actorId: 'ana', ownerId: undefined },
    ),
  ).toBe(false)
})

it('monta o que é enviado, sem nada além do combinado', () => {
  const actor = {
    id: 'ana',
    name: 'Ana',
    email: 'ana@x.com',
    role: 'ADMIN',
    formIds: [],
  }
  expect(
    buildPayload(
      {
        actor,
        action: 'PEDIDO_CRIADO',
        target: 'IT-1',
        data: { codigo: 'IT-1' },
      },
      new Date(0),
    ),
  ).toEqual({
    evento: 'pedido.criado',
    descricao: 'Fez um pedido',
    ocorridoEm: '1970-01-01T00:00:00.000Z',
    autor: { id: 'ana', nome: 'Ana', email: 'ana@x.com' },
    alvo: 'IT-1',
    detalhes: '',
    dados: { codigo: 'IT-1' },
  })
})

it.each([
  [{}, true],
  [{ url: 'http://localhost:5678/webhook' }, true],
  [{ url: 'exemplo.com' }, false],
  [{ url: 'javascript:alert(1)' }, false],
  [{ url: 'file:///etc/passwd' }, false],
  [{ url: 'https://ana:senha@exemplo.com' }, false],
  [{ allEvents: false }, false],
  [{ allEvents: false, actions: ['LOGIN'] }, true],
  [{ actions: ['INVENTADA'] }, false],
  [{ scope: 'OUTRO' }, false],
  [{ name: ' ' }, false],
])('valida %o', (change, isValid) => {
  expect(webhookSchema.safeParse({ ...VALID, ...change }).success).toBe(isValid)
})
