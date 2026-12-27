import type { BlockType } from '@/constants/email-options.constants'
import type {
  EmailBlock,
  EmailBlockOf,
  EmailTheme,
} from '@/schemas/email-template.schema'
import { paragraph, richText } from './rich-text'

export const PRIMARY = '#365c9d'
const WHITE = '#ffffff'
const DARK = '#18191b'
const SOFT = '#eef2f9'
const BORDER = '#e5e6e8'
const MUTED = '#62646a'

export const DEFAULT_THEME: EmailTheme = {
  background: '#f1f2f3',
  surface: WHITE,
  textColor: DARK,
  linkColor: PRIMARY,
  font: 'segoe',
  width: 600,
  radius: 16,
}

export const newBlockId = () => crypto.randomUUID().slice(0, 8)

const BLOCK_DEFAULTS: {
  [Type in BlockType]: Omit<
    EmailBlockOf<Type>,
    'id' | 'type' | 'paddingY' | 'paddingX' | 'background'
  >
} = {
  heading: { level: 2, content: richText(paragraph(['Escreva um título'])) },
  text: { content: richText(paragraph(['Escreva aqui o seu texto.'])) },
  button: {
    label: 'Abrir o SpaceFlow',
    href: '{{portalLink}}',
    color: PRIMARY,
    textColor: WHITE,
    radius: 10,
    align: 'left',
    isFullWidth: false,
  },
  image: {
    src: 'sala',
    alt: '',
    href: '',
    width: 100,
    radius: 12,
    align: 'center',
  },
  highlight: {
    label: 'Código da reserva',
    value: '{{code}}',
    color: SOFT,
    textColor: PRIMARY,
    radius: 12,
    align: 'center',
  },
  answers: { labelColor: MUTED },
  columns: {
    left: richText(paragraph(['Coluna da esquerda'])),
    right: richText(paragraph(['Coluna da direita'])),
  },
  links: {
    align: 'center',
    color: MUTED,
    items: [{ label: 'SpaceFlow', href: '{{portalLink}}' }],
  },
  divider: { color: BORDER, thickness: 1 },
  spacer: { height: 24 },
}

const NO_PADDING: BlockType[] = ['spacer']

export function createBlock<Type extends BlockType>(
  type: Type,
  changes: Partial<EmailBlockOf<Type>> = {},
  id = newBlockId(),
) {
  const hasPadding = !NO_PADDING.includes(type)
  return {
    id,
    type,
    paddingY: hasPadding ? 10 : 0,
    paddingX: hasPadding ? 32 : 0,
    background: null,
    ...structuredClone(BLOCK_DEFAULTS[type]),
    ...changes,
  } as unknown as EmailBlockOf<Type>
}

export const isTextBlock = (
  block: EmailBlock,
): block is EmailBlockOf<'heading' | 'text' | 'columns'> =>
  ['heading', 'text', 'columns'].includes(block.type)
