import { z } from 'zod'
import { findUnknownKey } from '@/modules/calendar/invite-template'

const template = (max: number) =>
  z
    .string('Campo obrigatório')
    .trim()
    .min(1, 'Campo obrigatório')
    .max(max, `Use até ${max} caracteres`)
    .superRefine((text, context) => {
      const key = findUnknownKey(text)
      if (key !== undefined)
        context.addIssue({
          code: 'custom',
          message: `A chave {{${key}}} não existe`,
        })
    })

export const inviteSchema = z.object({
  isActive: z.boolean(),
  title: template(150),
  description: template(2000),
})

export type InviteTemplate = z.infer<typeof inviteSchema>
