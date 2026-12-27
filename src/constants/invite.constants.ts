export const INVITE_KEYS = {
  room: 'Espaço',
  code: 'Código do pedido',
  requester: 'Solicitante',
  date: 'Data',
  shift: 'Turno',
  start: 'Hora de início',
  end: 'Hora de fim',
  form: 'Tipo de reserva',
  summary: 'Resumo das respostas',
  link: 'Link do SpaceFlow',
}
export type InviteKey = keyof typeof INVITE_KEYS
export type InviteValues = Record<InviteKey, string>

export const DEFAULT_INVITE = {
  title: '[SpaceFlow] {{room}}',
  description: `Reserva {{code}} confirmada.

Espaço: {{room}}
Quando: {{date}}, das {{start}} às {{end}} ({{shift}})
Solicitante: {{requester}}

{{summary}}

Acompanhe em {{link}}`,
}

export const SAMPLE_INVITE_VALUES: InviteValues = {
  room: 'Laboratório de Informática 1',
  code: 'IT-42',
  requester: 'Ana Souza',
  date: '10/03/2027',
  shift: 'Matutino',
  start: '07:00',
  end: '12:00',
  form: 'Salas com computadores',
  summary: 'Modalidade: Presencial\nParticipantes: 30\nSoftware: Office',
  link: 'https://spaceflow.exemplo.com/solicitacoes',
}
