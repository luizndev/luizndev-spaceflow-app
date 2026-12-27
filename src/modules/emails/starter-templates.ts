import {
  type EmailTrigger,
  getTrigger,
} from '@/constants/email-triggers.constants'
import type {
  EmailBlock,
  EmailTemplate,
  RichTextNode,
} from '@/schemas/email-template.schema'
import { createBlock, DEFAULT_THEME, PRIMARY } from './email-blocks'
import { BOLD, paragraph, richText, styled, variable } from './rich-text'

const HEADER_COLOR = '#0b1019'
const small = (color: string) =>
  ({
    type: 'textStyle',
    attrs: { color, fontSize: '13px' },
  }) as const

interface StarterContent {
  subject: string
  preheader: string
  title: Parameters<typeof paragraph>[0]
  body: RichTextNode[]
  details?: EmailBlock[]
  button?: { label: string; href: string }
  accent?: string
}

const bold = (key: string) => variable(key, [BOLD])
const greeting = paragraph(['Olá, ', variable('firstName'), '!'])

function buildBlocks({
  title,
  body,
  details = [],
  button,
  accent = PRIMARY,
}: StarterContent): EmailBlock[] {
  return [
    createBlock(
      'text',
      {
        paddingY: 20,
        background: HEADER_COLOR,
        content: richText(
          paragraph([
            styled('SpaceFlow', BOLD, {
              type: 'textStyle',
              attrs: { color: '#ffffff', fontSize: '20px' },
            }),
          ]),
        ),
      },
      'header',
    ),
    createBlock('spacer', { height: 20 }, 'top'),
    createBlock(
      'heading',
      { level: 1, content: richText(paragraph(title)) },
      'title',
    ),
    createBlock('text', { content: richText(...body) }, 'body'),
    ...details,
    ...(button
      ? [
          createBlock(
            'button',
            { ...button, color: accent, paddingY: 16 },
            'button',
          ),
        ]
      : []),
    createBlock('spacer', { height: 16 }, 'bottom'),
    createBlock('divider', { paddingY: 0 }, 'line'),
    createBlock(
      'text',
      {
        paddingY: 20,
        content: richText(
          paragraph(
            [
              styled(
                'SpaceFlow - Gerenciamento de espaços. Você recebeu este e-mail porque usa o portal.',
                small('#62646a'),
              ),
            ],
            { align: 'center' },
          ),
        ),
      },
      'footer',
    ),
  ]
}

const reservationDetails = (accent = PRIMARY): EmailBlock[] => [
  createBlock('highlight', { textColor: accent }, 'code'),
  createBlock(
    'columns',
    {
      left: richText(
        paragraph([styled('Espaço', small('#62646a'))]),
        paragraph([bold('room')]),
      ),
      right: richText(
        paragraph([styled('Quando', small('#62646a'))]),
        paragraph([bold('date')]),
      ),
    },
    'details',
  ),
]
const answers = () => createBlock('answers', {}, 'answers')
const REQUESTS = {
  label: 'Ver minhas solicitações',
  href: '{{requestsLink}}',
}

const STARTERS: Record<EmailTrigger, StarterContent> = {
  'reservation.created': {
    subject: 'Solicitação recebida - {{code}}',
    preheader: 'Seu pedido de {{room}} aguarda confirmação.',
    title: ['Recebemos sua solicitação'],
    body: [
      greeting,
      paragraph([
        'Seu pedido do espaço ',
        bold('room'),
        ' para o dia ',
        bold('date'),
        ' foi registrado e aguarda confirmação.',
      ]),
    ],
    details: [...reservationDetails(), answers()],
    button: REQUESTS,
  },
  'reservation.confirmed': {
    subject: 'Reserva confirmada - {{code}}',
    preheader: '{{room}} é seu no dia {{date}}.',
    title: ['Sua reserva foi confirmada'],
    accent: '#168b8a',
    body: [
      greeting,
      paragraph([
        'Está tudo certo: o espaço ',
        bold('room'),
        ' é seu no dia ',
        bold('date'),
        '.',
      ]),
    ],
    details: reservationDetails('#168b8a'),
    button: REQUESTS,
  },
  'reservation.denied': {
    subject: 'Reserva não aprovada - {{code}}',
    preheader: 'O pedido de {{room}} para {{date}} não foi aprovado.',
    title: ['Sua reserva não foi aprovada'],
    accent: '#dc2626',
    body: [
      greeting,
      paragraph([
        'O pedido do espaço ',
        bold('room'),
        ' para o dia ',
        bold('date'),
        ' não foi aprovado.',
      ]),
      paragraph([
        'Você pode fazer um novo pedido com outra data ou outro espaço.',
      ]),
    ],
    details: reservationDetails('#dc2626'),
    button: {
      label: 'Fazer um novo pedido',
      href: '{{requestsLink}}',
    },
  },
  'reservation.reopened': {
    subject: 'Sua reserva voltou para análise - {{code}}',
    preheader: 'Avisaremos assim que houver uma decisão.',
    title: ['Sua reserva voltou para análise'],
    accent: '#a96f05',
    body: [
      greeting,
      paragraph([
        'O pedido do espaço ',
        bold('room'),
        ' para o dia ',
        bold('date'),
        ' está de novo aguardando confirmação. Avisaremos quando houver uma decisão.',
      ]),
    ],
    details: reservationDetails('#a96f05'),
    button: REQUESTS,
  },
  'reservation.review_requested': {
    subject: 'Novo pedido para avaliar - {{code}}',
    preheader: '{{requester}} pediu {{room}} para {{date}}.',
    title: ['Chegou um pedido novo'],
    body: [
      greeting,
      paragraph([
        bold('requester'),
        ' pediu o espaço ',
        bold('room'),
        ' para o dia ',
        bold('date'),
        ' em ',
        variable('form'),
        '.',
      ]),
    ],
    details: [...reservationDetails(), answers()],
    button: { label: 'Avaliar o pedido', href: '{{reviewLink}}' },
  },
  'user.first_login': {
    subject: 'Boas-vindas ao SpaceFlow, {{firstName}}',
    preheader: 'Reserve salas, laboratórios e equipamentos em poucos passos.',
    title: ['Boas-vindas, ', variable('firstName')],
    body: [
      paragraph([
        'Sua conta está pronta. No SpaceFlow você reserva salas, laboratórios e equipamentos e acompanha cada pedido.',
      ]),
    ],
    button: { label: 'Fazer uma reserva', href: '{{portalLink}}' },
  },
  'user.login': {
    subject: 'Novo acesso à sua conta do SpaceFlow',
    preheader: 'Você entrou em {{now}}.',
    title: ['Você entrou no SpaceFlow'],
    body: [
      greeting,
      paragraph([
        'Registramos um acesso à sua conta (',
        variable('email'),
        ') em ',
        bold('now'),
        '.',
      ]),
      paragraph(['Se não foi você, avise o suporte.']),
    ],
    button: { label: 'Abrir o SpaceFlow', href: '{{portalLink}}' },
  },
  'user.access_changed': {
    subject: 'Suas permissões no SpaceFlow mudaram',
    preheader: 'Seu papel agora é {{role}}.',
    title: ['Suas permissões mudaram'],
    body: [
      greeting,
      paragraph([
        variable('changedBy'),
        ' atualizou o seu acesso. Seu papel agora é ',
        bold('role'),
        '.',
      ]),
    ],
    button: { label: 'Abrir o SpaceFlow', href: '{{portalLink}}' },
  },
  'user.deleted': {
    subject: 'Sua conta do SpaceFlow foi excluída',
    preheader: 'Seus dados pessoais foram apagados.',
    title: ['Sua conta foi excluída'],
    body: [
      greeting,
      paragraph([
        'Como você pediu, apagamos sua conta e seus dados pessoais do SpaceFlow em ',
        bold('now'),
        '.',
      ]),
      paragraph([
        'Se quiser voltar, é só entrar de novo com a sua conta Microsoft.',
      ]),
    ],
  },
}

export function createStarterTemplate(trigger: EmailTrigger): EmailTemplate {
  const starter = STARTERS[trigger]
  return {
    name: getTrigger(trigger).label,
    trigger,
    formIds: [],
    subject: starter.subject,
    preheader: starter.preheader,
    isActive: true,
    design: { theme: { ...DEFAULT_THEME }, blocks: buildBlocks(starter) },
    html: null,
  }
}

export function createForumTemplate(formIds: string[]): EmailTemplate {
  const starter: StarterContent = {
    subject: 'Confirmação de Reserva - {{code}}',
    preheader: '{{room}}, {{date}}',
    title: ['Confirmação de Reserva: ', variable('form')],
    body: [
      paragraph(['Olá,']),
      paragraph([
        'Iniciando este fórum para uma reserva feita para o dia ',
        bold('date'),
        ' no ambiente ',
        bold('room'),
        '.',
      ]),
      paragraph(['Solicitante: ', bold('name')]),
    ],
    details: [...reservationDetails(), answers()],
    button: REQUESTS,
  }
  return {
    ...createStarterTemplate('reservation.created'),
    name: 'Reserva feita, com fórum por e-mail',
    formIds,
    subject: starter.subject,
    preheader: starter.preheader,
    design: { theme: { ...DEFAULT_THEME }, blocks: buildBlocks(starter) },
  }
}
