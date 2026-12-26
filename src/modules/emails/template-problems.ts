import {
  type EmailTrigger,
  getTrigger,
} from '@/constants/email-triggers.constants'
import { BLOCK_LABELS } from '@/constants/email-options.constants'
import type { EmailBlock, EmailDesign } from '@/schemas/email-template.schema'
import { findPlaceholders } from '@/utils/placeholders'
import { isVariableOf } from './email-variables'
import { toText } from './rich-text'

export function getBlockTexts(block: EmailBlock): string[] {
  switch (block.type) {
    case 'heading':
    case 'text':
      return [toText(block.content)]
    case 'columns':
      return [toText(block.left), toText(block.right)]
    case 'button':
      return [block.label, block.href]
    case 'image':
      return [block.alt, block.href]
    case 'highlight':
      return [block.label, block.value]
    case 'links':
      return block.items.flatMap(({ label, href }) => [label, href])
    default:
      return []
  }
}

interface CheckedTemplate {
  trigger: EmailTrigger
  subject: string
  preheader: string
  design: EmailDesign
}
interface TemplateProblem {
  path: (string | number)[]
  message: string
}

export function findTemplateProblems({
  trigger,
  subject,
  preheader,
  design,
}: CheckedTemplate): TemplateProblem[] {
  const { label, hasReservation } = getTrigger(trigger)
  const check = (
    path: TemplateProblem['path'],
    place: string,
    text: string,
  ): TemplateProblem[] =>
    findPlaceholders(text)
      .filter((key) => !isVariableOf(trigger, key))
      .map((key) => ({
        path,
        message: `${place}: o dado {{${key}}} não existe em "${label}"`,
      }))

  return [
    ...check(['subject'], 'Assunto', subject),
    ...check(['preheader'], 'Prévia', preheader),
    ...design.blocks.flatMap((block, index) => {
      const path = ['design', 'blocks', index]
      const place = `Bloco ${index + 1} (${BLOCK_LABELS[block.type]})`
      const problems = getBlockTexts(block).flatMap((text) =>
        check(path, place, text),
      )
      return block.type === 'answers' && !hasReservation
        ? [
            ...problems,
            { path, message: `${place}: só funciona nos e-mails de reserva` },
          ]
        : problems
    }),
  ]
}
