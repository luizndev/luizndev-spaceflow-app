import { keysOf } from '@/utils/object'
import type {
  AuditEvent,
  WebhookPayload,
  WebhookSubscription,
} from '@/types/webhook.types'
import {
  AUDIT_ACTIONS,
  type AuditAction,
} from '@/constants/audit-actions.constants'

export const WEBHOOK_EVENTS: Record<AuditAction, string> = {
  PEDIDO_CRIADO: 'pedido.criado',
  PEDIDO_STATUS: 'pedido.status_alterado',
  LOGIN: 'usuario.entrou',
  CONTA_EXCLUIDA: 'usuario.excluido',
  USUARIO_ALTERADO: 'usuario.alterado',
  FORMULARIO_CRIADO: 'formulario.criado',
  FORMULARIO_ALTERADO: 'formulario.alterado',
  FOTO_ENVIADA: 'foto.enviada',
  AVISO_CRIADO: 'aviso.criado',
  AVISO_ALTERADO: 'aviso.alterado',
  AVISO_EXCLUIDO: 'aviso.excluido',
  MURAL_ALTERADO: 'mural.alterado',
  COMUNICADO_CRIADO: 'comunicado.criado',
  COMUNICADO_ALTERADO: 'comunicado.alterado',
  COMUNICADO_EXCLUIDO: 'comunicado.excluido',
  TURNO_CRIADO: 'turno.criado',
  TURNO_ALTERADO: 'turno.alterado',
  TURNO_EXCLUIDO: 'turno.excluido',
  CONVITE_ALTERADO: 'convite.alterado',
  WEBHOOK_CRIADO: 'webhook.criado',
  WEBHOOK_ALTERADO: 'webhook.alterado',
  WEBHOOK_EXCLUIDO: 'webhook.excluido',
}
export const TEST_EVENT = 'webhook.teste'

const GROUP_LABELS: Record<string, string> = {
  pedido: 'Pedidos',
  usuario: 'Usuários',
  formulario: 'Formulários e fotos',
  foto: 'Formulários e fotos',
  aviso: 'Mural de avisos',
  mural: 'Mural de avisos',
  comunicado: 'Comunicados',
  turno: 'Configurações',
  convite: 'Configurações',
  webhook: 'Webhooks',
}

export const EVENT_GROUPS = Object.entries(
  Object.groupBy(
    keysOf(WEBHOOK_EVENTS).map((action) => ({
      action,
      event: WEBHOOK_EVENTS[action],
      label: AUDIT_ACTIONS[action],
    })),
    ({ event }) => GROUP_LABELS[event.split('.')[0]],
  ),
).map(([label, events]) => ({ label, events: events ?? [] }))
export type EventGroup = (typeof EVENT_GROUPS)[number]

interface Occurrence {
  action: AuditAction
  actorId: string
  ownerId?: string
}

export function isInterested(
  { actions, personId, isActive }: WebhookSubscription,
  { action, actorId, ownerId }: Occurrence,
) {
  if (!isActive || (actions.length > 0 && !actions.includes(action)))
    return false
  return !personId || personId === actorId || personId === ownerId
}

export const buildPayload = (
  { actor, action, target, details = '', data = {} }: AuditEvent,
  now = new Date(),
): WebhookPayload => ({
  evento: WEBHOOK_EVENTS[action],
  descricao: AUDIT_ACTIONS[action],
  ocorridoEm: now.toISOString(),
  autor: { id: actor.id, nome: actor.name, email: actor.email },
  alvo: target,
  detalhes: details,
  dados: data,
})
