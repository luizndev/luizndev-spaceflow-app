import { keysOf } from '@/utils/object'

export const STATUS_LABELS = {
  AGUARDANDO_CONFIRMACAO: 'Aguardando Confirmação',
  CONFIRMADO: 'Confirmado',
  NEGADO: 'Negado',
} as const

export type ReservationStatus = keyof typeof STATUS_LABELS
export type StatusLabel = (typeof STATUS_LABELS)[ReservationStatus]

export const STATUSES = keysOf(STATUS_LABELS)
