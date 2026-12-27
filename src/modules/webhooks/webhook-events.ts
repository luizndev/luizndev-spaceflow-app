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
  PEDIDO_CRIADO: 'reservation.created',
  PEDIDO_STATUS: 'reservation.status_changed',
  LOGIN: 'user.logged_in',
  CONTA_EXCLUIDA: 'user.deleted',
  USUARIO_ALTERADO: 'user.updated',
  FORMULARIO_CRIADO: 'form.created',
  FORMULARIO_ALTERADO: 'form.updated',
  FOTO_ENVIADA: 'photo.uploaded',
  AVISO_CRIADO: 'notice.created',
  AVISO_ALTERADO: 'notice.updated',
  AVISO_EXCLUIDO: 'notice.deleted',
  MURAL_ALTERADO: 'notice_board.updated',
  COMUNICADO_CRIADO: 'announcement.created',
  COMUNICADO_ALTERADO: 'announcement.updated',
  COMUNICADO_EXCLUIDO: 'announcement.deleted',
  TURNO_CRIADO: 'shift.created',
  TURNO_ALTERADO: 'shift.updated',
  TURNO_EXCLUIDO: 'shift.deleted',
  CONVITE_ALTERADO: 'invite.updated',
  EMAIL_CRIADO: 'email_template.created',
  EMAIL_ALTERADO: 'email_template.updated',
  EMAIL_EXCLUIDO: 'email_template.deleted',
  WEBHOOK_CRIADO: 'webhook.created',
  WEBHOOK_ALTERADO: 'webhook.updated',
  WEBHOOK_EXCLUIDO: 'webhook.deleted',
}
export const TEST_EVENT = 'webhook.test'

const GROUP_LABELS: Record<string, string> = {
  reservation: 'Pedidos',
  user: 'Usuários',
  form: 'Formulários e fotos',
  photo: 'Formulários e fotos',
  notice: 'Mural de avisos',
  notice_board: 'Mural de avisos',
  announcement: 'Comunicados',
  shift: 'Configurações',
  invite: 'Configurações',
  email_template: 'Templates de e-mail',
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
  event: WEBHOOK_EVENTS[action],
  description: AUDIT_ACTIONS[action],
  occurredAt: now.toISOString(),
  actor: { id: actor.id, name: actor.name, email: actor.email },
  target,
  details,
  data,
})
