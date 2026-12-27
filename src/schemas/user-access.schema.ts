import { z } from 'zod'
import { ROLE_LABELS } from '@/constants/roles.constants'
import { keysOf } from '@/utils/object'

export const userAccessSchema = z.object({
  role: z.enum(keysOf(ROLE_LABELS), 'Escolha o nível de acesso'),
  formIds: z.array(z.string()).max(1000).default([]),
})
