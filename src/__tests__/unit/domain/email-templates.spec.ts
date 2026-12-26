import { EMAIL_TRIGGERS } from '@/constants/email-triggers.constants'
import { BLOCK_LABELS } from '@/constants/email-options.constants'
import { createBlock } from '@/modules/emails/email-blocks'
import {
  duplicateBlock,
  insertBlock,
  moveBlock,
  removeBlock,
  shiftBlock,
  updateBlock,
} from '@/modules/emails/email-editing'
import {
  getSampleValues,
  getVariableGroups,
  getVariableLabel,
} from '@/modules/emails/email-variables'
import {
  paragraph,
  richText,
  toText,
  variable,
} from '@/modules/emails/rich-text'
import { createStarterTemplate } from '@/modules/emails/starter-templates'
import {
  type EmailBlock,
  emailTemplateSchema,
} from '@/schemas/email-template.schema'
import { keysOf } from '@/utils/object'
import { getSeedForm } from '../../support/forms'

const login = createStarterTemplate('user.login')
const withBlock = (block: EmailBlock, template = login) => ({
  ...template,
  design: { ...template.design, blocks: [block] },
})
const getProblems = (template: unknown) =>
  emailTemplateSchema
    .safeParse(template)
    .error?.issues.map(({ message }) => message) ?? []

it.each(keysOf(EMAIL_TRIGGERS))('o modelo pronto de %s é válido', (trigger) => {
  const template = createStarterTemplate(trigger)
  expect(emailTemplateSchema.parse(template)).toEqual(template)
})

it.each(keysOf(BLOCK_LABELS))('o bloco %s já nasce válido', (type) => {
  const template = createStarterTemplate('reservation.created')
  expect(getProblems(withBlock(createBlock(type), template))).toEqual([])
})

describe('dados do gatilho', () => {
  it('a pessoa está em todos, e a reserva só onde existe uma', () => {
    const getKeys = (trigger: 'user.login' | 'reservation.created') =>
      getVariableGroups(trigger, [getSeedForm('laboratorio')])
        .flatMap(({ variables }) => variables)
        .map(({ key }) => key)
    expect(getKeys('user.login')).toContain('firstName')
    expect(getKeys('user.login')).not.toContain('code')
    expect(getKeys('reservation.created')).toEqual(
      expect.arrayContaining(['firstName', 'code', 'answers.software']),
    )
  })

  it('mostra o nome da pergunta e usa ele como exemplo', () => {
    const groups = getVariableGroups('reservation.created', [
      getSeedForm('laboratorio'),
    ])
    const label = getVariableLabel('answers.software', groups)
    expect(label).toMatch(/software/i)
    expect(getSampleValues(groups)['answers.software']).toBe(`[${label}]`)
    expect(getVariableLabel('answers.antiga')).toBe('antiga')
  })

  it('recusa dado que o gatilho não tem, dizendo onde', () => {
    expect(getProblems({ ...login, subject: 'Pedido {{code}}' })).toEqual([
      'Assunto: o dado {{code}} não existe em "Novo login"',
    ])
    expect(
      getProblems(
        withBlock(
          createBlock('text', {
            content: richText(paragraph([variable('room')])),
          }),
        ),
      ),
    ).toEqual(['Bloco 1 (Texto): o dado {{room}} não existe em "Novo login"'])
    expect(getProblems(withBlock(createBlock('answers')))).toEqual([
      'Bloco 1 (Respostas do pedido): só funciona nos e-mails de reserva',
    ])
  })
})

describe('segurança do conteúdo', () => {
  it.each(['javascript:alert(1)', 'data:text/html,x', '{{name}}', '//x.com'])(
    'recusa o link %s',
    (href) => {
      expect(
        getProblems(withBlock(createBlock('button', { href }))),
      ).toHaveLength(1)
    },
  )

  it('descarta estilo inválido e recusa elemento desconhecido', () => {
    const styledText = (attrs: object) =>
      withBlock({
        ...createBlock('text'),
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'x',
                  marks: [{ type: 'textStyle', attrs }],
                },
              ],
            },
          ],
        },
      } as EmailBlock)
    const parsed = emailTemplateSchema.parse(
      styledText({ color: 'red;background:url(x)', fontSize: '900px' }),
    )
    expect(JSON.stringify(parsed)).not.toMatch(/url|900/)
    const unknown = withBlock({
      ...createBlock('text'),
      content: { type: 'doc', content: [{ type: 'script' }] },
    } as unknown as EmailBlock)
    expect(getProblems(unknown).length).toBeGreaterThan(0)
  })
})

describe('editar os blocos', () => {
  const design = {
    ...login.design,
    blocks: ['a', 'b', 'c'].map((id) => createBlock('divider', {}, id)),
  }
  const ids = ({ blocks }: { blocks: EmailBlock[] }) =>
    blocks.map(({ id }) => id).join('')

  it('insere, move, duplica, muda e remove', () => {
    expect(ids(insertBlock(design, createBlock('spacer', {}, 'x'), 1))).toBe(
      'axbc',
    )
    expect(ids(insertBlock(design, createBlock('spacer', {}, 'x')))).toBe(
      'abcx',
    )
    expect(ids(moveBlock(design, 'a', 2))).toBe('bca')
    expect(moveBlock(design, 'z', 0)).toBe(design)
    expect(ids(shiftBlock(design, 'c', -1))).toBe('acb')
    expect(shiftBlock(design, 'c', 1)).toBe(design)
    expect(ids(removeBlock(design, 'b'))).toBe('ac')
    const copy = duplicateBlock(design, 'a')
    expect(copy.design.blocks[1].id).toBe(copy.id)
    expect(updateBlock(design, 'b', { paddingY: 40 }).blocks[1].paddingY).toBe(
      40,
    )
  })
})

it('lê o texto corrido, com listas e dados', () => {
  expect(
    toText(
      richText(paragraph(['Oi ', variable('name')]), {
        type: 'bulletList',
        content: [{ type: 'listItem', content: [paragraph(['um'])] }],
      }),
    ),
  ).toBe('Oi {{name}}\num')
})
