import { z } from 'zod'
import {
  EMAIL_FONTS,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
} from '@/constants/email-options.constants'
import {
  EMAIL_TRIGGERS,
  type EmailTrigger,
} from '@/constants/email-triggers.constants'
import { isPhoto } from '@/modules/forms/form-photos'
import { MAX_HTML_LENGTH } from '@/modules/emails/email-html'
import { findTemplateProblems } from '@/modules/emails/template-problems'
import { keysOf } from '@/utils/object'

const COLOR = /^(#[0-9a-f]{6}|rgb\(\d{1,3}, ?\d{1,3}, ?\d{1,3}\))$/i
const LINK = /^(https?:\/\/|mailto:|tel:|\{\{\s*\w+Link\s*\}\})\S*$/i
const MAX_BLOCKS = 60
const MAX_DESIGN_LENGTH = 200_000

const color = z.string().regex(COLOR, 'Escolha uma cor válida')
const link = z
  .string()
  .trim()
  .max(2000)
  .regex(LINK, 'Os links começam com https://, mailto: ou um link do SpaceFlow')
const optionalLink = z.union([z.literal(''), link])
const size = (max: number, min = 0) => z.number().min(min).max(max)
const align = z.enum(['left', 'center', 'right'])
const optionalStyle = <T extends z.ZodType>(schema: T) =>
  schema.nullish().catch(null)

const fontSize = z
  .string()
  .regex(/^\d{1,2}px$/)
  .refine((value) => {
    const pixels = parseInt(value, 10)
    return pixels >= MIN_FONT_SIZE && pixels <= MAX_FONT_SIZE
  })
const fontFamily = z
  .string()
  .refine((family) =>
    Object.values(EMAIL_FONTS).some((font) => font.family === family),
  )

const markSchema = z.discriminatedUnion('type', [
  z.object({ type: z.enum(['bold', 'italic', 'underline', 'strike']) }),
  z.object({ type: z.literal('link'), attrs: z.object({ href: link }) }),
  z.object({
    type: z.literal('textStyle'),
    attrs: z.object({
      color: optionalStyle(color),
      backgroundColor: optionalStyle(color),
      fontSize: optionalStyle(fontSize),
      fontFamily: optionalStyle(fontFamily),
    }),
  }),
])
const marks = z.array(markSchema).optional()

const inlineSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string().max(10_000), marks }),
  z.object({
    type: z.literal('variable'),
    attrs: z.object({ key: z.string().max(100) }),
    marks,
  }),
  z.object({ type: z.literal('hardBreak'), marks }),
])

const paragraphSchema = z.object({
  type: z.literal('paragraph'),
  attrs: z.object({ textAlign: optionalStyle(align) }).optional(),
  content: z.array(inlineSchema).optional(),
})
const listItemSchema = z.object({
  type: z.literal('listItem'),
  get content() {
    return z.array(z.union([paragraphSchema, listSchema]))
  },
})
const listSchema = z.object({
  type: z.enum(['bulletList', 'orderedList']),
  get content(): z.ZodArray<typeof listItemSchema> {
    return z.array(listItemSchema)
  },
})
export const richTextSchema = z.object({
  type: z.literal('doc'),
  content: z.array(z.union([paragraphSchema, listSchema])),
})

const box = {
  id: z.string().min(1).max(40),
  paddingY: size(80),
  paddingX: size(80),
  background: color.nullable(),
}

const blockSchema = z.discriminatedUnion('type', [
  z.object({
    ...box,
    type: z.literal('heading'),
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    content: richTextSchema,
  }),
  z.object({ ...box, type: z.literal('text'), content: richTextSchema }),
  z.object({
    ...box,
    type: z.literal('button'),
    label: z.string().trim().min(1, 'Escreva o texto do botão').max(80),
    href: link,
    color,
    textColor: color,
    radius: size(40),
    align,
    isFullWidth: z.boolean(),
  }),
  z.object({
    ...box,
    type: z.literal('image'),
    src: z.union([
      z.string().refine(isPhoto),
      z.string().regex(/^https:\/\/\S+$/, 'Escolha uma imagem'),
    ]),
    alt: z.string().trim().max(200),
    href: optionalLink,
    width: size(100, 10),
    radius: size(40),
    align,
  }),
  z.object({
    ...box,
    type: z.literal('highlight'),
    label: z.string().trim().max(80),
    value: z.string().trim().min(1, 'Escreva o texto do destaque').max(200),
    color,
    textColor: color,
    radius: size(40),
    align,
  }),
  z.object({
    ...box,
    type: z.literal('answers'),
    labelColor: color,
  }),
  z.object({
    ...box,
    type: z.literal('columns'),
    left: richTextSchema,
    right: richTextSchema,
  }),
  z.object({
    ...box,
    type: z.literal('links'),
    align,
    color,
    items: z
      .array(
        z.object({
          label: z.string().trim().min(1, 'Dê um nome para cada link').max(60),
          href: link,
        }),
      )
      .min(1, 'Adicione pelo menos um link')
      .max(6),
  }),
  z.object({
    ...box,
    type: z.literal('divider'),
    color,
    thickness: size(10, 1),
  }),
  z.object({
    ...box,
    type: z.literal('spacer'),
    height: size(160, 4),
  }),
])

const themeSchema = z.object({
  background: color,
  surface: color,
  textColor: color,
  linkColor: color,
  font: z.enum(keysOf(EMAIL_FONTS)),
  width: size(720, 480),
  radius: size(40),
})

const designSchema = z
  .object({
    theme: themeSchema,
    blocks: z
      .array(blockSchema)
      .min(1, 'Coloque pelo menos um bloco no e-mail')
      .max(MAX_BLOCKS, `Use até ${MAX_BLOCKS} blocos`),
  })
  .refine(
    (design) => JSON.stringify(design).length <= MAX_DESIGN_LENGTH,
    'O e-mail está grande demais',
  )

export const emailTemplateSchema = z
  .object({
    name: z.string().trim().min(1, 'Dê um nome para o template').max(80),
    trigger: z.enum(keysOf(EMAIL_TRIGGERS)),
    formIds: z.array(z.string().max(60)).max(50),
    subject: z.string().trim().min(1, 'Escreva o assunto').max(200),
    preheader: z.string().trim().max(200),
    isActive: z.boolean(),
    design: designSchema,
    html: z
      .string()
      .trim()
      .min(1, 'Escreva o HTML do e-mail')
      .max(MAX_HTML_LENGTH, 'O HTML está grande demais')
      .nullable(),
  })
  .superRefine((template, context) => {
    for (const { path, message } of findTemplateProblems(template))
      context.addIssue({ code: 'custom', path, message })
  })

export type RichText = z.infer<typeof richTextSchema>
export type RichTextNode = RichText['content'][number]
export type RichTextInline = z.infer<typeof inlineSchema>
export type RichTextMark = z.infer<typeof markSchema>
export type EmailBlock = z.infer<typeof blockSchema>
export type EmailBlockOf<Type extends EmailBlock['type']> = Extract<
  EmailBlock,
  { type: Type }
>
export type EmailTheme = z.infer<typeof themeSchema>
export type EmailDesign = z.infer<typeof designSchema>
export type EmailAlign = z.infer<typeof align>
export type EmailTemplate = z.infer<typeof emailTemplateSchema> & {
  trigger: EmailTrigger
}
