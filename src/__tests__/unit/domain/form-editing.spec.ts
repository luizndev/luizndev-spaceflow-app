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

const text = (id: string): FormField => ({ id, type: 'texto', label: id })
const definition = partial<FormDefinition>({
  steps: [
    { title: 'Um', fields: [text('date'), text('a'), text('b')] },
    { title: 'Dois', fields: [text('c')] },
    { title: 'Três', fields: [] },
  ],
})
const ids = ({ steps }: Pick<FormDefinition, 'steps'>) =>
  steps.map(({ fields }) => fields.map(({ id }) => id).join(' '))

describe('perguntas', () => {
  it('cria no fim da etapa ou logo depois de outra, e devolve o código novo', () => {
    expect(addField(definition, { stepIndex: 1 }).id).toBe('field')
    expect(ids(addField(definition, { stepIndex: 1 }).definition)).toEqual([
      'date a b',
      'c field',
      '',
    ])
    expect(ids(addField(definition, { fieldId: 'a' }).definition)).toEqual([
      'date a field b',
      'c',
      '',
    ])
    expect(
      getFields(addField(definition, { fieldId: 'a' }, 'aviso').definition)[2],
    ).not.toHaveProperty('required')
  })

  it('duplica com código próprio, altera e exclui', () => {
    const copy = duplicateField(definition, 'a')!
    expect(ids(copy.definition)[0]).toBe('date a field b')
    expect(getFields(copy.definition)[2]).toMatchObject({
      id: 'field',
      label: 'a',
    })
    expect(
      getFields(updateField(definition, 'c', { label: 'Novo' })).at(-1)?.label,
    ).toBe('Novo')
    expect(ids(removeField(definition, 'a'))[0]).toBe('date b')
  })

  it.each([
    ['para baixo', 'date', 'b', ['a b date', 'c', '']],
    ['para cima', 'b', 'date', ['b date a', 'c', '']],
    ['para outra etapa', 'c', 'a', ['date c a b', '', '']],
    ['para uma etapa vazia', 'a', getStepTarget(2), ['date b', 'c', 'a']],
    ['para o mesmo lugar', 'a', 'a', ['date a b', 'c', '']],
  ])('arrasta %s', (_, id, target, expected) => {
    expect(ids(moveField(definition, id, target))).toEqual(expected)
  })

  it('trocar o tipo guarda as opções e tira o que não serve mais', () => {
    const options = [{ group: 'G', items: [{ value: 'x', label: 'x' }] }]
    expect(
      changeFieldType({ ...text('a'), type: 'selecao', options }, 'escolha')
        .options,
    ).toBe(options)
    expect(
      changeFieldType({ ...text('a'), type: 'escala', max: 7 }, 'texto').max,
    ).toBeUndefined()
    expect(
      changeFieldType(text('a'), 'caixas').options?.[0].items,
    ).toHaveLength(1)
    expect(
      changeFieldType({ ...text('a'), role: 'inicio' }, 'texto').role,
    ).toBeUndefined()
  })
})

describe('etapas', () => {
  it('nasce depois da atual com uma pergunta', () => {
    expect(ids(addStep(definition, 0).definition)).toEqual([
      'date a b',
      'field',
      'c',
      '',
    ])
  })

  it('junta com a anterior e só exclui quando não tem field do sistema', () => {
    expect(ids(mergeStepWithPrevious(definition, 1))).toEqual([
      'date a b c',
      '',
    ])
    expect(canRemoveStep(definition, 0)).toBe(false)
    expect(canRemoveStep(definition, 1)).toBe(true)
  })
})

describe('opções', () => {
  const groups = [
    {
      group: 'Opções',
      items: [
        { value: 'Opção 1', label: 'Opção 1' },
        { value: 'antigo', label: 'Novo nome' },
      ],
    },
  ]
  const names = (list: OptionGroup[]) =>
    list.map(({ items }) => items.map(({ label }) => label))

  it('usa o próximo nome livre', () => {
    expect(names(addOption(groups, 0))).toEqual([
      ['Opção 1', 'Novo nome', 'Opção 2'],
    ])
    expect(addOptionGroup(groups)[1]).toMatchObject({
      group: 'Grupo 1',
      items: [{ label: 'Opção 2' }],
    })
  })

  it('o valor acompanha o nome, a não ser que já fosse outro', () => {
    expect(updateOption(groups, 0, 0, { label: 'Sala' })[0].items[0]).toEqual({
      value: 'Sala',
      label: 'Sala',
    })
    expect(updateOption(groups, 0, 1, { label: 'Sala' })[0].items[1]).toEqual({
      value: 'antigo',
      label: 'Sala',
    })
  })

  it('colar uma lista cria uma opção por linha, e o grupo vazio sai', () => {
    expect(names(pasteOptions(groups, 0, 0, ['A', 'B', 'C']))).toEqual([
      ['A', 'B', 'C', 'Novo nome'],
    ])
    expect(removeOption(addOptionGroup(groups), 1, 0)).toEqual(groups)
  })
})
