import { z } from 'zod'

export const idSchema = z
  .string('Requisição inválida')
  .regex(/^[\w-]{1,100}$/, 'Requisição inválida')
