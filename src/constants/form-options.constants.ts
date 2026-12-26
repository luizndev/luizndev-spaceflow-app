export const FIELD_TYPES = {
  texto: 'Resposta curta',
  paragrafo: 'Parágrafo',
  numero: 'Número',
  escolha: 'Múltipla escolha',
  caixas: 'Caixas de seleção',
  selecao: 'Lista suspensa',
  laboratorio: 'Espaço com foto',
  arquivo: 'Envio de arquivo',
  escala: 'Escala linear',
  classificacao: 'Classificação',
  dia: 'Data',
  horario: 'Horário',
  aviso: 'Texto informativo',
  data: 'Data da reserva',
  turno: 'Turno',
}
export type FieldType = keyof typeof FIELD_TYPES

export const TYPE_GROUPS: FieldType[][] = [
  ['texto', 'paragrafo', 'numero'],
  ['escolha', 'caixas', 'selecao', 'laboratorio'],
  ['arquivo'],
  ['escala', 'classificacao'],
  ['dia', 'horario'],
  ['aviso'],
]

export const ROOM_TYPES: FieldType[] = ['texto', 'selecao', 'laboratorio']
export const HAS_OPTIONS: FieldType[] = [
  'escolha',
  'caixas',
  'selecao',
  'laboratorio',
]
export const HAS_SCALE: FieldType[] = ['escala', 'classificacao']
export const DEFAULT_SCALE = 5
export const MAX_SCALE = 10

export const FIELD_ROLES = {
  titulo: 'Título na agenda',
  periodo: 'Turno',
  detalhe: 'Detalhe na lista',
  inicio: 'Hora de início',
  fim: 'Hora de fim',
}
export type FieldRole = keyof typeof FIELD_ROLES
export const TIME_ROLES: FieldRole[] = ['inicio', 'fim']

export const LOCKS = {
  nenhum: 'Não bloqueia',
  dia: 'Um pedido por ambiente por dia',
  turno: 'Um pedido por ambiente por turno',
}
export type FormLock = keyof typeof LOCKS

export const FORM_COLORS = {
  primaria: 'Primária',
  roxo: 'Roxo',
  ambar: 'Âmbar',
  azul: 'Azul',
  rosa: 'Rosa',
  verde: 'Verde',
}
export type FormColor = keyof typeof FORM_COLORS

export const WEEKDAYS = [
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
]
