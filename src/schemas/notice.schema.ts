import type { Role } from '@/constants/roles.constants'
import { keysOf } from '@/utils/object'
import { z } from 'zod'

export const NOTICE_CATEGORIES = {
  AVISO: 'Aviso',
  MANUTENCAO: 'Manutenção',
  EVENTO: 'Evento',
}
export const AUDIENCES = {
  TODOS: 'Todos',
  PROFESSORES: 'Só professores',
  EDITORES: 'Só editores',
}
export const CONFLICT_CHOICES = ['', 'MANTER', 'SUBSTITUIR'] as const

export type NoticeCategory = keyof typeof NOTICE_CATEGORIES
export type Audience = keyof typeof AUDIENCES

const text = (max: number) =>
  z
    .string('Campo obrigatório')
    .trim()
    .min(1, 'Campo obrigatório')
    .max(max, `Use até ${max} caracteres`)
const optionalDate = z
  .union([z.literal(''), z.iso.date('Data inválida')])
  .default('')

export const noticeSchema = z
  .object({
    category: z.enum(keysOf(NOTICE_CATEGORIES), 'Escolha uma categoria'),
    title: text(80),
    description: text(400),
    author: text(60),
    isUrgent: z.boolean(),
    isActive: z.boolean(),
    publishOn: optionalDate,
    expiresOn: optionalDate,
  })
  .refine(
    ({ publishOn, expiresOn }) =>
      !publishOn || !expiresOn || expiresOn >= publishOn,
    {
      path: ['expiresOn'],
      message: 'O fim precisa ser depois do começo',
    },
  )

export const announcementSchema = z
  .object({
    title: text(80),
    description: text(1000),
    audience: z.enum(keysOf(AUDIENCES), 'Escolha quem vai ver'),
    startsOn: optionalDate,
    endsOn: optionalDate,
    isActive: z.boolean(),
    removeMedia: z.boolean().default(false),
    showAgain: z.boolean().default(false),
    onConflict: z.enum(CONFLICT_CHOICES).default(''),
  })
  .refine(
    ({ startsOn, endsOn }) => !startsOn || !endsOn || endsOn >= startsOn,
    {
      path: ['endsOn'],
      message: 'O fim precisa ser depois do começo',
    },
  )

const AUDIENCES_BY_ROLE: Record<Role, Audience[]> = {
  PROFESSOR: ['TODOS', 'PROFESSORES'],
  EDITOR: ['TODOS', 'EDITORES'],
  ADMIN: ['TODOS'],
}
export const getAudiences = (role: Role) => AUDIENCES_BY_ROLE[role]

export type ConflictChoice = (typeof CONFLICT_CHOICES)[number]
export type NoticeInput = z.infer<typeof noticeSchema>
export type AnnouncementInput = z.infer<typeof announcementSchema>

export const boardSchema = z.object({ isActive: z.boolean() })
