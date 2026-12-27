export const EMAIL_FONTS = {
  arial: { label: 'Arial', family: 'Arial, Helvetica, sans-serif' },
  verdana: { label: 'Verdana', family: 'Verdana, Geneva, sans-serif' },
  tahoma: { label: 'Tahoma', family: 'Tahoma, Geneva, sans-serif' },
  trebuchet: {
    label: 'Trebuchet MS',
    family: "'Trebuchet MS', Tahoma, sans-serif",
  },
  segoe: { label: 'Segoe UI', family: "'Segoe UI', Roboto, Arial, sans-serif" },
  georgia: { label: 'Georgia', family: "Georgia, 'Times New Roman', serif" },
  times: {
    label: 'Times New Roman',
    family: "'Times New Roman', Times, serif",
  },
  palatino: {
    label: 'Palatino',
    family: "'Palatino Linotype', Palatino, Georgia, serif",
  },
  garamond: { label: 'Garamond', family: 'Garamond, Georgia, serif' },
  courier: {
    label: 'Courier New',
    family: "'Courier New', Courier, monospace",
  },
  impact: { label: 'Impact', family: "Impact, 'Arial Black', sans-serif" },
}
export type EmailFont = keyof typeof EMAIL_FONTS

export const FONT_SIZES = [
  12, 13, 14, 15, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64,
]
export const MIN_FONT_SIZE = 8
export const MAX_FONT_SIZE = 96

export const EMAIL_COLORS = [
  '#18191b',
  '#62646a',
  '#ffffff',
  '#f1f2f3',
  '#365c9d',
  '#0b1019',
  '#a5c8f8',
  '#168b8a',
  '#508521',
  '#c38b26',
  '#dc2626',
  '#ba4079',
]

export const HEADING_SIZES = { 1: 28, 2: 22, 3: 18 } as const
export const TEXT_SIZE = 16
export const LINE_HEIGHT = 1.5
export const PARAGRAPH_GAP = 10

export const BLOCK_LABELS = {
  heading: 'Título',
  text: 'Texto',
  button: 'Botão',
  image: 'Imagem',
  highlight: 'Destaque',
  answers: 'Respostas do pedido',
  columns: 'Duas colunas',
  links: 'Links',
  divider: 'Linha',
  spacer: 'Espaço',
}
export type BlockType = keyof typeof BLOCK_LABELS
