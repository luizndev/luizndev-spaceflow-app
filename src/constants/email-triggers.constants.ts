export const EMAIL_VARIABLES = {
  name: { label: 'Nome completo', sample: 'Ana Souza' },
  firstName: { label: 'Primeiro nome', sample: 'Ana' },
  email: { label: 'E-mail', sample: 'ana.souza@exemplo.com' },
  jobTitle: { label: 'Cargo', sample: 'Docente' },
  role: { label: 'Papel no SpaceFlow', sample: 'Professor' },
  portalLink: {
    label: 'Link do SpaceFlow',
    sample: 'https://spaceflow.exemplo.com',
  },
  now: { label: 'Data e hora do envio', sample: '10/03/2027, 08:15' },
  code: { label: 'Código da reserva', sample: 'IT-42' },
  date: { label: 'Data da reserva', sample: '15/03/2027' },
  room: { label: 'Espaço', sample: 'Laboratório de Informática 1' },
  shift: { label: 'Turno', sample: 'Matutino' },
  start: { label: 'Hora de início', sample: '07:00' },
  end: { label: 'Hora de fim', sample: '12:00' },
  form: { label: 'Tipo de reserva', sample: 'Salas com computadores' },
  status: { label: 'Status', sample: 'Confirmado' },
  previousStatus: {
    label: 'Status anterior',
    sample: 'Aguardando Confirmação',
  },
  summary: {
    label: 'Resumo das respostas',
    sample: 'Modalidade: Presencial\nParticipantes: 30\nSoftware: Office',
  },
  requester: { label: 'Quem pediu', sample: 'Bruno Lima' },
  requesterEmail: {
    label: 'E-mail de quem pediu',
    sample: 'bruno.lima@exemplo.com',
  },
  reviewer: { label: 'Quem avaliou', sample: 'Carla Dias' },
  requestsLink: {
    label: 'Link das solicitações',
    sample: 'https://spaceflow.exemplo.com/solicitacoes',
  },
  reviewLink: {
    label: 'Link para avaliar',
    sample: 'https://spaceflow.exemplo.com/administracao/reservas',
  },
  managedForms: {
    label: 'Formulários que gerencia',
    sample: 'Salas com computadores, Itens',
  },
  changedBy: { label: 'Quem mudou', sample: 'Carla Dias' },
}
export type EmailVariable = keyof typeof EMAIL_VARIABLES

export const PERSON_VARIABLES = [
  'name',
  'firstName',
  'email',
  'jobTitle',
  'role',
  'portalLink',
  'now',
] as const satisfies EmailVariable[]

const RESERVATION_VARIABLES = [
  'code',
  'date',
  'room',
  'shift',
  'start',
  'end',
  'form',
  'status',
  'summary',
  'requestsLink',
] as const satisfies EmailVariable[]

interface EmailTriggerDetails {
  label: string
  description: string
  group: 'Reservas' | 'Conta'
  recipient: string
  variables: readonly EmailVariable[]
  hasReservation: boolean
}

const reservation = (
  details: Pick<EmailTriggerDetails, 'label' | 'description'> &
    Partial<EmailTriggerDetails>,
  extra: readonly EmailVariable[] = [],
): EmailTriggerDetails => ({
  group: 'Reservas',
  recipient: 'Quem fez o pedido',
  hasReservation: true,
  variables: [...RESERVATION_VARIABLES, ...extra],
  ...details,
})
const account = (
  details: Pick<EmailTriggerDetails, 'label' | 'description'>,
  variables: readonly EmailVariable[] = [],
): EmailTriggerDetails => ({
  group: 'Conta',
  recipient: 'A própria pessoa',
  hasReservation: false,
  variables,
  ...details,
})

export const EMAIL_TRIGGERS = {
  'reservation.created': reservation({
    label: 'Reserva feita',
    description: 'Assim que a pessoa envia o pedido, com o código da reserva.',
  }),
  'reservation.confirmed': reservation(
    {
      label: 'Reserva confirmada',
      description: 'Quando alguém da gestão aceita o pedido.',
    },
    ['previousStatus', 'reviewer'],
  ),
  'reservation.denied': reservation(
    {
      label: 'Reserva negada',
      description: 'Quando alguém da gestão recusa o pedido.',
    },
    ['previousStatus', 'reviewer'],
  ),
  'reservation.reopened': reservation(
    {
      label: 'Reserva voltou para análise',
      description: 'Quando um pedido já avaliado volta a aguardar confirmação.',
    },
    ['previousStatus', 'reviewer'],
  ),
  'reservation.review_requested': reservation(
    {
      label: 'Pedido para avaliar',
      description: 'Avisa a gestão que chegou um pedido novo.',
      recipient: 'Quem edita o formulário',
    },
    ['requester', 'requesterEmail', 'reviewLink'],
  ),
  'user.first_login': account({
    label: 'Primeiro acesso',
    description: 'Boas-vindas, na primeira vez que a pessoa entra.',
  }),
  'user.login': account({
    label: 'Novo login',
    description: 'A cada entrada depois da primeira.',
  }),
  'user.access_changed': account(
    {
      label: 'Permissões alteradas',
      description: 'Quando a administração muda o papel ou os formulários.',
    },
    ['managedForms', 'changedBy'],
  ),
  'user.deleted': account({
    label: 'Conta excluída',
    description: 'Confirma que a conta e os dados pessoais foram apagados.',
  }),
} satisfies Record<string, EmailTriggerDetails>

export type EmailTrigger = keyof typeof EMAIL_TRIGGERS

export const getTrigger = (trigger: EmailTrigger): EmailTriggerDetails =>
  EMAIL_TRIGGERS[trigger]
