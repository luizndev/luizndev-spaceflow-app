import { partial } from '../../support/partial'
import {
  type FormDefinition,
  type FormField,
  type OptionGroup,
} from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import {
  addField,
  addOption,
  addOptionGroup,
  addStep,
  canRemoveStep,
  changeFieldType,
  duplicateField,
  getStepTarget,
  mergeStepWithPrevious,
  moveField,
  pasteOptions,
  removeField,
  removeOption,
  updateField,
  updateOption,
} from '@/modules/forms/form-editing'

const text = (id: string): FormField => ({ id, tipo: 'texto', rotulo: id })
const definicao = partial<FormDefinition>({
  etapas: [
    { titulo: 'Um', campos: [text('data'), text('a'), text('b')] },
    { titulo: 'Dois', campos: [text('c')] },
    { titulo: 'Três', campos: [] },
  ],
})
const ids = ({ etapas }: Pick<FormDefinition, 'etapas'>) =>
  etapas.map(({ campos }) => campos.map(({ id }) => id).join(' '))

describe('perguntas', () => {
  it('cria no fim da etapa ou logo depois de outra, e devolve o código novo', () => {
    expect(addField(definicao, { stepIndex: 1 }).id).toBe('campo')
    expect(ids(addField(definicao, { stepIndex: 1 }).definicao)).toEqual([
      'data a b',
      'c campo',
      '',
    ])
    expect(ids(addField(definicao, { fieldId: 'a' }).definicao)).toEqual([
      'data a campo b',
      'c',
      '',
    ])
    expect(
      getFields(addField(definicao, { fieldId: 'a' }, 'aviso').definicao)[2],
    ).not.toHaveProperty('obrigatorio')
  })

  it('duplica com código próprio, altera e exclui', () => {
    const copy = duplicateField(definicao, 'a')!
    expect(ids(copy.definicao)[0]).toBe('data a campo b')
    expect(getFields(copy.definicao)[2]).toMatchObject({
      id: 'campo',
      rotulo: 'a',
    })
    expect(
      getFields(updateField(definicao, 'c', { rotulo: 'Novo' })).at(-1)?.rotulo,
    ).toBe('Novo')
    expect(ids(removeField(definicao, 'a'))[0]).toBe('data b')
  })

  it.each([
    ['para baixo', 'data', 'b', ['a b data', 'c', '']],
    ['para cima', 'b', 'data', ['b data a', 'c', '']],
    ['para outra etapa', 'c', 'a', ['data c a b', '', '']],
    ['para uma etapa vazia', 'a', getStepTarget(2), ['data b', 'c', 'a']],
    ['para o mesmo lugar', 'a', 'a', ['data a b', 'c', '']],
  ])('arrasta %s', (_, id, target, expected) => {
    expect(ids(moveField(definicao, id, target))).toEqual(expected)
  })

  it('trocar o tipo guarda as opções e tira o que não serve mais', () => {
    const opcoes = [{ grupo: 'G', itens: [{ valor: 'x', rotulo: 'x' }] }]
    expect(
      changeFieldType({ ...text('a'), tipo: 'selecao', opcoes }, 'escolha')
        .opcoes,
    ).toBe(opcoes)
    expect(
      changeFieldType({ ...text('a'), tipo: 'escala', maximo: 7 }, 'texto')
        .maximo,
    ).toBeUndefined()
    expect(changeFieldType(text('a'), 'caixas').opcoes?.[0].itens).toHaveLength(
      1,
    )
    expect(
      changeFieldType({ ...text('a'), papel: 'periodo' }, 'caixas').papel,
    ).toBeUndefined()
  })
})

describe('etapas', () => {
  it('nasce depois da atual com uma pergunta', () => {
    expect(ids(addStep(definicao, 0).definicao)).toEqual([
      'data a b',
      'campo',
      'c',
      '',
    ])
  })

  it('junta com a anterior e só exclui quando não tem campo do sistema', () => {
    expect(ids(mergeStepWithPrevious(definicao, 1))).toEqual(['data a b c', ''])
    expect(canRemoveStep(definicao, 0)).toBe(false)
    expect(canRemoveStep(definicao, 1)).toBe(true)
  })
})

describe('opções', () => {
  const groups = [
    {
      grupo: 'Opções',
      itens: [
        { valor: 'Opção 1', rotulo: 'Opção 1' },
        { valor: 'antigo', rotulo: 'Novo nome' },
      ],
    },
  ]
  const names = (list: OptionGroup[]) =>
    list.map(({ itens }) => itens.map(({ rotulo }) => rotulo))

  it('usa o próximo nome livre', () => {
    expect(names(addOption(groups, 0))).toEqual([
      ['Opção 1', 'Novo nome', 'Opção 2'],
    ])
    expect(addOptionGroup(groups)[1]).toMatchObject({
      grupo: 'Grupo 1',
      itens: [{ rotulo: 'Opção 2' }],
    })
  })

  it('o valor acompanha o nome, a não ser que já fosse outro', () => {
    expect(updateOption(groups, 0, 0, { rotulo: 'Sala' })[0].itens[0]).toEqual({
      valor: 'Sala',
      rotulo: 'Sala',
    })
    expect(updateOption(groups, 0, 1, { rotulo: 'Sala' })[0].itens[1]).toEqual({
      valor: 'antigo',
      rotulo: 'Sala',
    })
  })

  it('colar uma lista cria uma opção por linha, e o grupo vazio sai', () => {
    expect(names(pasteOptions(groups, 0, 0, ['A', 'B', 'C']))).toEqual([
      ['A', 'B', 'C', 'Novo nome'],
    ])
    expect(removeOption(addOptionGroup(groups), 1, 0)).toEqual(groups)
  })
})
