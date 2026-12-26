import type {
  RichText,
  RichTextInline,
  RichTextMark,
  RichTextNode,
} from '@/schemas/email-template.schema'
import { toPlaceholder } from '@/utils/placeholders'

type InlineInput = string | RichTextInline
interface ParagraphOptions {
  align?: 'left' | 'center' | 'right'
}

const toInline = (item: InlineInput): RichTextInline =>
  typeof item === 'string' ? { type: 'text', text: item } : item

export const variable = (
  key: string,
  marks?: RichTextMark[],
): RichTextInline => ({
  type: 'variable',
  attrs: { key },
  ...(marks && { marks }),
})

export const styled = (
  text: string,
  ...marks: RichTextMark[]
): RichTextInline => ({ type: 'text', text, marks })

export const BOLD: RichTextMark = { type: 'bold' }

export const paragraph = (
  items: InlineInput[],
  { align }: ParagraphOptions = {},
): RichTextNode => ({
  type: 'paragraph',
  ...(align && { attrs: { textAlign: align } }),
  ...(items.length > 0 && { content: items.map(toInline) }),
})

export const richText = (...paragraphs: RichTextNode[]): RichText => ({
  type: 'doc',
  content: paragraphs,
})

const inlineToText = (inline: RichTextInline) => {
  if (inline.type === 'text') return inline.text
  return inline.type === 'variable' ? toPlaceholder(inline.attrs.key) : '\n'
}

const nodeToText = (node: RichTextNode): string =>
  node.type === 'paragraph'
    ? (node.content ?? []).map(inlineToText).join('')
    : node.content
        .flatMap((item) => item.content)
        .map(nodeToText)
        .join('\n')

export const toText = ({ content }: RichText) =>
  content.map(nodeToText).join('\n')
