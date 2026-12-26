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
  createAnswersSchema(getOpenForm(formId).definition, TODAY).safeParse(input)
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
      date: '2026-03-10',
      shift: 'matutino',
      modalidade: 'Presencial',
      alunos: '30',
      software: ['Office'],
      equipamento: 'Nenhum',
      observacao: '',
      room: 'Laboratório de Informática 1',
    })
  })

  it('aponta todos os campos obrigatórios de uma vez', () => {
    expect(Object.keys(errorsOf('laboratorio', {})).sort()).toEqual(
      [
        'alunos',
        'room',
        'date',
        'equipamento',
        'modalidade',
        'software',
        'terms',
        'shift',
      ].sort(),
    )
  })

  it.each([
    ['antecedência de 7 dias', { date: '2026-03-06' }, 'date'],
    ['fim de semana', { date: '2026-03-14' }, 'date'],
    ['data que não existe', { date: '2026-02-30' }, 'date'],
    ['turno que não existe', { shift: 'madrugada' }, 'shift'],
    ['zero alunos', { alunos: '0' }, 'alunos'],
    ['alunos demais', { alunos: '1001' }, 'alunos'],
    ['alunos quebrados', { alunos: '1.5' }, 'alunos'],
    ['software fora da lista', { software: ['Doom'] }, 'software'],
    ['laboratório inventado', { room: 'Sala secreta' }, 'room'],
    [
      'laboratório fechado no dia',
      { room: 'Laboratório de Informática 5' },
      'room',
    ],
    ['texto longo demais', { modalidade: 'a'.repeat(501) }, 'modalidade'],
    ['objeto no lugar de texto', { modalidade: { a: 1 } }, 'modalidade'],
    ['termo não aceito', { terms: 'true' }, 'terms'],
  ])('recusa %s', (_, changes, field) => {
    expect(
      Object.keys(errorsOf('laboratorio', informaticaInput(changes))),
    ).toEqual([field])
  })

  it('aceita vários softwares, na ordem do formulário, e recusa um texto solto', () => {
    const chosen = informaticaInput({
      software: ['Office', 'Algetec', 'Office'],
    })
    expect(validate('laboratorio', chosen).data?.software).toEqual([
      'Office',
      'Algetec',
    ])
    expect(
      errorsOf('laboratorio', informaticaInput({ software: 'Office' })),
    ).toHaveProperty('software')
  })

  describe('software Outros', () => {
    const blender = {
      name: 'Blender',
      license: 'Gratuito',
      link: 'blender.org',
    }
    const withOthers = (outrosSoftwares: unknown) =>
      informaticaInput({
        date: '2026-03-12',
        room: 'Laboratório de Informática 2',
        software: ['Office', 'Outros'],
        outrosSoftwares,
      })
    const errorWith = (items: unknown) =>
      errorsOf('laboratorio', withOthers(items)).outrosSoftwares

    it('pede a lista e 10 dias de antecedência', () => {
      const input = informaticaInput({ software: ['Office', 'Outros'] })
      expect(Object.keys(errorsOf('laboratorio', input)).sort()).toEqual([
        'date',
        'outrosSoftwares',
      ])
    })

    it('guarda mais de um, completa o endereço e escreve um por linha', () => {
      const maya = {
        name: 'Maya',
        license: 'Pago',
        link: 'https://autodesk.com/maya',
        extra: 'fora',
      }
      const { data } = validate('laboratorio', withOthers([blender, maya]))
      expect(data?.outrosSoftwares).toEqual([
        { ...blender, link: 'https://blender.org' },
        { name: 'Maya', license: 'Pago', link: 'https://autodesk.com/maya' },
      ])
      expect(
        buildAnswers(getOpenForm('laboratorio').definition, data!).find(
          ({ id }) => id === 'outrosSoftwares',
        )?.value,
      ).toBe(
        'Blender · Gratuito · https://blender.org\nMaya · Pago · https://autodesk.com/maya',
      )
    })

    it.each([
      ['vazia', [], 'Adicione pelo menos um item'],
      ['que não é lista', 'Blender', 'Adicione pelo menos um item'],
      [
        'com o segundo incompleto',
        [blender, { name: 'Maya' }],
        'software 2, Pago ou gratuito: preencha',
      ],
      [
        'com licença inventada',
        [{ ...blender, license: 'Pirata' }],
        'software 1, Pago ou gratuito: escolha uma opção',
      ],
      [
        'com link que executa código',
        [{ ...blender, link: 'javascript:alert(1)' }],
        'software 1, Link de download: use um link válido, como https://site.com',
      ],
      [
        'comprida demais',
        Array.from({ length: 21 }, () => blender),
        'Use até 20 itens',
      ],
    ])('recusa lista %s', (_, items, message) => {
      expect(errorWith(items)).toBe(message)
    })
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
  const { definition } = getSeedForm('laboratorio')
  expect(getMinimumDays(definition, {})).toBe(7)
  expect(getMinimumDays(definition, { software: ['Office', 'Outros'] })).toBe(
    10,
  )
})

it('os laboratórios mudam com o dia da semana', () => {
  const field = getFields(getSeedForm('laboratorio').definition).find(
    ({ id }) => id === 'room',
  )!
  const numbersOn = (date: string) =>
    getAvailableGroups(field, date).flatMap(({ items }) =>
      items.map(({ value }) => value.at(-1)),
    )
  expect(numbersOn('2026-03-09')).toEqual(['1', '2', '8'])
  expect(numbersOn('2026-03-10')).toEqual(['1', '2', '8', '9'])
  expect(numbersOn('2026-03-11')).toEqual(['1', '2'])
})

it('as respostas guardam o rótulo e o texto da opção, sem data, ambiente e vazios', () => {
  const { definition } = getOpenForm('laboratorio')
  const { data } = validate(
    'laboratorio',
    informaticaInput({ software: ['ImageScope', 'Office'] }),
  )
  expect(buildAnswers(definition, data!)).toEqual([
    shiftAnswer('matutino'),
    { id: 'modalidade', label: 'Modalidade', value: 'Presencial' },
    { id: 'alunos', label: 'Participantes', value: '30', role: 'detalhe' },
    { id: 'software', label: 'Software', value: 'Laminário Digital, Office' },
    { id: 'equipamento', label: 'Item', value: 'Nenhum' },
  ])
})
