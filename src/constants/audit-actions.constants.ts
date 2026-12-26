import { isKeyOf } from '@/utils/object'

export const AUDIT_ACTIONS = {
  LOGIN: 'Entrou no SpaceFlow',
  PEDIDO_CRIADO: 'Fez um pedido',
  PEDIDO_STATUS: 'Mudou o status de um pedido',
  CONTA_EXCLUIDA: 'Excluiu a própria conta',
  USUARIO_ALTERADO: 'Alterou um usuário',
  FORMULARIO_CRIADO: 'Criou um formulário',
  FORMULARIO_ALTERADO: 'Alterou um formulário',
  FOTO_ENVIADA: 'Enviou uma foto',
  AVISO_CRIADO: 'Criou um aviso',
  AVISO_ALTERADO: 'Alterou um aviso',
  AVISO_EXCLUIDO: 'Excluiu um aviso',
  MURAL_ALTERADO: 'Ligou ou desligou o mural',
  COMUNICADO_CRIADO: 'Criou um comunicado',
  COMUNICADO_ALTERADO: 'Alterou um comunicado',
  COMUNICADO_EXCLUIDO: 'Excluiu um comunicado',
  TURNO_CRIADO: 'Criou um turno',
  TURNO_ALTERADO: 'Alterou um turno',
  TURNO_EXCLUIDO: 'Excluiu um turno',
  CONVITE_ALTERADO: 'Alterou o convite da agenda',
  EMAIL_CRIADO: 'Criou um template de e-mail',
  EMAIL_ALTERADO: 'Alterou um template de e-mail',
  EMAIL_EXCLUIDO: 'Excluiu um template de e-mail',
  WEBHOOK_CRIADO: 'Criou um webhook',
  WEBHOOK_ALTERADO: 'Alterou um webhook',
  WEBHOOK_EXCLUIDO: 'Excluiu um webhook',
}

export type AuditAction = keyof typeof AUDIT_ACTIONS

export const getActionLabel = (action: string) =>
  isKeyOf(AUDIT_ACTIONS, action) ? AUDIT_ACTIONS[action] : action
