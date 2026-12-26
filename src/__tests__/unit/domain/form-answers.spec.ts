import { createAnswersSchema } from '@/schemas/form-answers.schema'
import {
  buildAnswers,
  getAvailableGroups,
  getMinimumDays,
} from '@/modules/forms/form-answers'
import { getFields } from '@/modules/forms/form-fields'
import { getFieldErrors } from '@/utils/field-errors'
import { getOpenForm, getSeedForm } from '../../support/forms'
import {
  equipamentoInput,
  informaticaInput,
  multidisciplinarInput,
  TODAY,
} from '../../support/reservation-inputs'
import { shiftAnswer } from '../../support/shifts'

const validate = (formId: string, input: unknown) =>
  createAnswersSchema(getOpenForm(formId).definicao, TODAY).safeParse(input)
const errorsOf = (formId: string, input: unknown) =>
  getFieldErrors(validate(formId, input))

describe('laboratório de informática', () => {
  it('aceita um pedido completo e descarta o que não é do formulário', () => {
    const { data } = validate(
      'laboratorio',
      informaticaInput({
        userId: 'outro',
        status: 'CONFIRMADO',
        link: 'escondido',
      }),
    )
    expect(data).toEqual({
      data: '2026-03-10',
      turno: 'matutino',
      modalidade: 'Presencial',
      alunos: '30',
      software: 'Office',
      equipamento: 'Nenhum',
      observacao: '',
      ambiente: 'Laboratório de Informática 1',
    })
  })

  it('aponta todos os campos obrigatórios de uma vez', () => {
    expect(Object.keys(errorsOf('laboratorio', {})).sort()).toEqual(
      [
        'alunos',
        'ambiente',
        'data',
        'equipamento',
        'modalidade',
        'software',
        'terms',
        'turno',
      ].sort(),
    )
  })

  it.each([
    ['antecedência de 7 dias', { data: '2026-03-06' }, 'data'],
    ['fim de semana', { data: '2026-03-14' }, 'data'],
    ['data que não existe', { data: '2026-02-30' }, 'data'],
    ['turno que não existe', { turno: 'madrugada' }, 'turno'],
    ['zero alunos', { alunos: '0' }, 'alunos'],
    ['alunos demais', { alunos: '1001' }, 'alunos'],
    ['alunos quebrados', { alunos: '1.5' }, 'alunos'],
    ['software fora da lista', { software: 'Doom' }, 'software'],
    ['laboratório inventado', { ambiente: 'Sala secreta' }, 'ambiente'],
    [
      'laboratório fechado no dia',
      { ambiente: 'Laboratório de Informática 5' },
      'ambiente',
    ],
    ['texto longo demais', { modalidade: 'a'.repeat(501) }, 'modalidade'],
    ['objeto no lugar de texto', { modalidade: { a: 1 } }, 'modalidade'],
    ['termo não aceito', { terms: 'true' }, 'terms'],
  ])('recusa %s', (_, changes, field) => {
    expect(
      Object.keys(errorsOf('laboratorio', informaticaInput(changes))),
    ).toEqual([field])
  })

  it('software Outros pede os dados da instalação e 10 dias', () => {
    const input = informaticaInput({ software: 'Outros' })
    expect(Object.keys(errorsOf('laboratorio', input)).sort()).toEqual([
      'data',
      'licenca',
      'link',
      'softwareOutros',
    ])
    const complete = {
      ...input,
      data: '2026-03-12',
      softwareOutros: 'Blender',
      licenca: 'gratuito',
      link: 'blender.org',
      ambiente: 'Laboratório de Informática 2',
    }
    expect(validate('laboratorio', complete).success).toBe(true)
  })
})

it('multidisciplinar exige o PDF, com tipo e tamanho certos', () => {
  const errorWith = (roteiro: unknown) =>
    errorsOf('multidisciplinar', multidisciplinarInput({ roteiro })).roteiro
  const pdf = (size: number) =>
    new File([new Uint8Array(size)], 'r.pdf', { type: 'application/pdf' })
  expect(errorWith(pdf(10))).toBeUndefined()
  expect(errorWith(null)).toBeDefined()
  expect(errorWith('texto')).toBeDefined()
  expect(
    errorWith(new File(['a'], 'r.txt', { type: 'text/plain' })),
  ).toBeDefined()
  expect(errorWith(pdf(4 * 1024 * 1024 + 1))).toBe(
    'O arquivo deve ter até 4 MB',
  )
})

it('equipamento aceita modalidade vazia', () => {
  expect(
    validate('equipamento', equipamentoInput({ modalidade: '' })).success,
  ).toBe(true)
})

it('o prazo é o da opção mais exigente, só enquanto ela está visível', () => {
  const { definicao } = getSeedForm('laboratorio')
  expect(getMinimumDays(definicao, {})).toBe(7)
  expect(getMinimumDays(definicao, { software: 'Outros' })).toBe(10)
})

it('os laboratórios mudam com o dia da semana', () => {
  const field = getFields(getSeedForm('laboratorio').definicao).find(
    ({ id }) => id === 'ambiente',
  )!
  const numbersOn = (date: string) =>
    getAvailableGroups(field, date).flatMap(({ itens }) =>
      itens.map(({ valor }) => valor.at(-1)),
    )
  expect(numbersOn('2026-03-09')).toEqual(['1', '2', '8'])
  expect(numbersOn('2026-03-10')).toEqual(['1', '2', '8', '9'])
  expect(numbersOn('2026-03-11')).toEqual(['1', '2'])
})

it('as respostas guardam o rótulo e o texto da opção, sem data, ambiente e vazios', () => {
  const { definicao } = getOpenForm('laboratorio')
  const { data } = validate(
    'laboratorio',
    informaticaInput({ software: 'ImageScope' }),
  )
  expect(buildAnswers(definicao, data!)).toEqual([
    shiftAnswer('matutino'),
    { id: 'modalidade', rotulo: 'Modalidade', valor: 'Presencial' },
    { id: 'alunos', rotulo: 'Participantes', valor: '30', papel: 'detalhe' },
    { id: 'software', rotulo: 'Software', valor: 'Laminário Digital' },
    { id: 'equipamento', rotulo: 'Item', valor: 'Nenhum' },
  ])
})
