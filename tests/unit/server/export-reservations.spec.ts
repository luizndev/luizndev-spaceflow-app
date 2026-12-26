import { partial } from '../../support/partial'
import type { PdfGenerator } from '@/server/ports/pdf-generator.port'
import type {
  OwnedReservation,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import type { Answer } from '@/domain/reservations/reservation.types'
import type { SessionUser } from '@/domain/auth/user.types'
import {
  createReservationsPdf,
  toPrintable,
} from '@/server/pdf/reservations-pdf'
import { createExportReservations } from '@/server/use-cases/reservations/export-reservations.use-case'

const reservation = (
  token: string,
  userId = 'ana',
  formId = 'salas',
  respostas: Partial<Answer>[] = [{ rotulo: 'Observação', valor: 'Não há' }],
) =>
  partial<OwnedReservation>({
    token,
    userId,
    form: { id: formId, nome: 'Salas com computadores' },
    status: 'Confirmado',
    ambiente: 'Laboratório 1',
    data: '2027-01-20',
    solicitadaEm: '2026-12-25',
    professor: { name: 'Ana Souza', email: 'ana@kroton.com.br' },
    respostas,
  })
const items = [
  reservation('IT-1'),
  reservation('IT-2', 'bia'),
  reservation('EQP-1', 'bia', 'itens'),
]
const ana = partial<SessionUser>({
  id: 'ana',
  name: 'Ana',
  role: 'PROFESSOR',
  formIds: [],
})
const editor = partial<SessionUser>({
  id: 'edu',
  name: 'Edu',
  role: 'EDITOR',
  formIds: ['salas'],
})
const PDF = Uint8Array.from([1, 2, 3])
const createPdf = vi.fn<PdfGenerator>(async () => PDF)
const exportReservations = createExportReservations({
  reservations: partial<ReservationRepository>({
    listByTokens: async (tokens) =>
      items.filter(({ token }) => tokens.includes(token)),
  }),
  createPdf,
  today: () => '2026-12-26',
})
const countPages = (pdf: Uint8Array) =>
  Buffer.from(pdf)
    .toString('latin1')
    .match(/\/Type \/Page\b/g)?.length

it('exporta na ordem pedida, sem repetir', async () => {
  await expect(
    exportReservations(['IT-2', 'IT-1', 'IT-2'], editor),
  ).resolves.toEqual({
    content: PDF,
    fileName: 'pedidos-2026-12-26.pdf',
  })
  expect(createPdf.mock.lastCall?.[0].map(({ token }) => token)).toEqual([
    'IT-2',
    'IT-1',
  ])
  await expect(exportReservations(['IT-1'], ana)).resolves.toMatchObject({
    fileName: 'pedido-IT-1.pdf',
  })
})

it.each<[string, string[], SessionUser, number]>([
  ['pedido de outra pessoa', ['IT-1', 'IT-2'], ana, 404],
  ['formulário que o editor não cuida', ['IT-1', 'EQP-1'], editor, 404],
  ['pedido que não existe', ['IT-9'], editor, 404],
  ['nenhum pedido', [], editor, 400],
  [
    'pedidos demais',
    Array.from({ length: 201 }, (_, index) => `IT-${index}`),
    editor,
    400,
  ],
])('recusa %s', async (_, tokens, user, status) => {
  await expect(exportReservations(tokens, user)).rejects.toMatchObject({
    status,
  })
})

it('cada pedido começa numa página, e uma resposta enorme continua na seguinte', async () => {
  const pdf = await createReservationsPdf(items, { author: 'Edu' })
  expect(Buffer.from(pdf.subarray(0, 5)).toString()).toBe('%PDF-')
  expect(countPages(pdf)).toBe(3)
  const long = reservation('IT-3', 'ana', 'salas', [
    { rotulo: 'Texto', valor: 'Uma frase comprida. '.repeat(600) },
    { rotulo: 'Depois', valor: 'fim' },
  ])
  const pages = countPages(
    await createReservationsPdf([long], { author: 'Edu' }),
  )
  expect(pages).toBeGreaterThan(1)
  expect(pages).toBeLessThan(8)
})

it('mantém os acentos e tira o que a fonte não desenha', () => {
  expect(toPrintable('Ação “ok” – 5 €\r\nlinha 🎉')).toBe(
    'Ação “ok” – 5 €\nlinha ',
  )
})
