import { z } from 'zod'
import { STATUSES } from '@/constants/reservation-status.constants'

export const busyRoomsQuerySchema = z.object({
  date: z.iso.date('Data inválida'),
})

export const reservationStatusSchema = z.object({
  status: z.enum(STATUSES, 'Status inválido'),
})

export const idempotencyKeySchema = z
  .string('Requisição inválida')
  .regex(/^[\w-]{16,100}$/, 'Requisição inválida')
  .nullable()
