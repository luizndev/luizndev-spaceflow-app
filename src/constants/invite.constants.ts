export const INVITE_KEYS = {
  espaco: 'Espaço',
  codigo: 'Código do pedido',
  solicitante: 'Solicitante',
  data: 'Data',
  turno: 'Turno',
  inicio: 'Hora de início',
  fim: 'Hora de fim',
  formulario: 'Tipo de reserva',
  resumo: 'Resumo das respostas',
  link: 'Link do SpaceFlow',
}
export type InviteKey = keyof typeof INVITE_KEYS
export type InviteValues = Record<InviteKey, string>

export const DEFAULT_INVITE = {
  title: '[SpaceFlow] {{espaco}}',
  description: `Reserva {{codigo}} confirmada.

Espaço: {{espaco}}
Quando: {{data}}, das {{inicio}} às {{fim}} ({{turno}})
Solicitante: {{solicitante}}

{{resumo}}

Acompanhe em {{link}}`,
}

export const SAMPLE_INVITE_VALUES: InviteValues = {
  espaco: 'Laboratório de Informática 1',
  codigo: 'IT-42',
  solicitante: 'Ana Souza',
  data: '10/03/2027',
  turno: 'Matutino',
  inicio: '07:00',
  fim: '12:00',
  formulario: 'Salas com computadores',
  resumo: 'Modalidade: Presencial\nParticipantes: 30\nSoftware: Office',
  link: 'https://spaceflow.exemplo.com/solicitacoes',
}
