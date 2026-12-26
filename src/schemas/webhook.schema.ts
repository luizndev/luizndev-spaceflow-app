import { keysOf } from '@/utils/object'
import { z } from 'zod'
import { WEBHOOK_EVENTS } from '@/modules/webhooks/webhook-events'

export const SCOPES = { TODOS: 'O sistema todo', EU: 'Só eu' }
export const DELIVERY_STATUS = {
  PENDENTE: 'Enviando',
  ENTREGUE: 'Entregue',
  FALHOU: 'Falhou',
}

export type WebhookScope = keyof typeof SCOPES
export type DeliveryStatus = keyof typeof DELIVERY_STATUS

function isWebAddress(text: string) {
  if (!URL.canParse(text)) return false
  const { protocol, username, password } = new URL(text)
  return ['http:', 'https:'].includes(protocol) && !username && !password
}

export const webhookSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Dê um nome ao webhook')
      .max(80, 'Use até 80 caracteres'),
    url: z
      .string()
      .trim()
      .max(2000, 'Endereço longo demais')
      .refine(
        isWebAddress,
        'Digite um endereço que comece com https:// ou http://',
      ),
    scope: z.enum(keysOf(SCOPES), 'Escolha o alcance'),
    allEvents: z.boolean(),
    actions: z
      .array(z.enum(keysOf(WEBHOOK_EVENTS), 'Evento desconhecido'))
      .max(100),
    isActive: z.boolean(),
  })
  .refine(({ allEvents, actions }) => allEvents || actions.length > 0, {
    path: ['actions'],
    message: 'Escolha pelo menos um evento',
  })

export type WebhookInput = z.infer<typeof webhookSchema>
