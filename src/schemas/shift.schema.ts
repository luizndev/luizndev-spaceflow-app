import { z } from 'zod'

const time = z
  .string('Informe o horário')
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Informe o horário')

export const shiftSlotSchema = z.object({
  id: z.string(),
  name: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
})

export const shiftSchema = z
  .object({
    name: z
      .string('Campo obrigatório')
      .trim()
      .min(1, 'Campo obrigatório')
      .max(40, 'Use até 40 caracteres'),
    startsAt: time,
    endsAt: time,
    isActive: z.boolean(),
  })
  .refine(({ startsAt, endsAt }) => endsAt > startsAt, {
    path: ['endsAt'],
    message: 'O fim precisa ser depois do começo',
  })

export type ShiftSlot = z.infer<typeof shiftSlotSchema>
export type ShiftInput = z.infer<typeof shiftSchema>
