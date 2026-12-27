import { partial } from '../../support/partial'
import type { SessionUser } from '@/types/user.types'
import { createFindOpenForm } from '@/server/use-cases/reservations/find-open-form.use-case'
import { createCreateReservation } from '@/server/use-cases/reservations/create-reservation.use-case'
import { createListBusyRooms } from '@/server/use-cases/reservations/list-busy-rooms.use-case'
import { createReviewUseCases } from '@/server/use-cases/reservations/review-reservations.use-case'
import {
  createFakeAudit,
  createFakeCalendar,
  createFakeCalendarEvents,
  createFakeForms,
  createFakeNotifier,
  createFakeReservations,
  createFakeShifts,
  createFakeTransaction,
} from '../../support/fakes'
import {
  equipamentoInput,
  informaticaInput,
  multidisciplinarInput,
  TODAY,
} from '../../support/reservation-inputs'
import { getShiftSlot } from '../../support/shifts'

const user = partial<SessionUser>({
  id: 'ana',
  name: 'Ana Souza',
  email: 'ana@empresa.com.br',
  role: 'PROFESSOR',
  formIds: [],
})
const editor = partial<SessionUser>({
  id: 'edu',
  name: 'Edu',
  email: 'edu@empresa.com.br',
  role: 'EDITOR',
  formIds: ['laboratorio'],
})
const admin = partial<SessionUser>({
  id: 'adm',
  name: 'Adm',
  email: 'adm@empresa.com.br',
  role: 'ADMIN',
  formIds: [],
})
let forms: ReturnType<typeof createFakeForms>
let shifts: ReturnType<typeof createFakeShifts>
let reservations: ReturnType<typeof createFakeReservations>
let audit: ReturnType<typeof createFakeAudit>
let notifier: ReturnType<typeof createFakeNotifier>
let createReservation: ReturnType<typeof createCreateReservation>
let review: ReturnType<typeof createReviewUseCases>
let calendar: ReturnType<typeof createFakeCalendar>
let calendarEvents: ReturnType<typeof createFakeCalendarEvents>
let syncLater: ReturnType<typeof vi.fn<(token: string) => void>>
let today: string
let listBusyRooms: ReturnType<typeof createListBusyRooms>

beforeEach(() => {
  forms = createFakeForms()
  shifts = createFakeShifts()
  reservations = createFakeReservations(forms)
  audit = createFakeAudit()
  notifier = createFakeNotifier()
  calendar = createFakeCalendar()
  calendarEvents = createFakeCalendarEvents()
  syncLater = vi.fn()
  today = TODAY
  const transaction = createFakeTransaction({
    reservations,
    audit,
    calendarEvents,
  })
  createReservation = createCreateReservation({
    findOpenForm: createFindOpenForm({ forms, shifts }),
    reservations,
    transaction,
    notifyByEmail: notifier.notifyByEmail,
    copyEmails: ['ti@empresa.com.br'],
    today: () => TODAY,
  })
  review = createReviewUseCases({
    reservations,
    transaction,
    calendar,
    syncLater,
    notifyByEmail: notifier.notifyByEmail,
    today: () => today,
  })
  listBusyRooms = createListBusyRooms({ reservations })
})

describe('fazer um pedido', () => {
  it('vincula ao usuário da sessão, gera o código e registra na auditoria', async () => {
    await expect(
      createReservation(
        'laboratorio',
        informaticaInput({ userId: 'outra', status: 'CONFIRMADO' }),
        user,
      ),
    ).resolves.toEqual({ token: 'IT-1' })
    expect(reservations.items[0]).toMatchObject({
      userId: 'ana',
      formId: 'laboratorio',
      status: 'AGUARDANDO_CONFIRMACAO',
      labSlot: 'laboratorio|2026-03-10|Laboratório de Informática 1|matutino',
    })
    expect(audit.records[0]).toMatchObject({
      actor: user,
      action: 'PEDIDO_CRIADO',
      target: 'IT-1',
    })
  })

  it('numera os códigos em sequência, separados por prefixo', async () => {
    const tokens: string[] = []
    for (const formId of ['equipamento', 'multidisciplinar', 'equipamento']) {
      const input =
        formId === 'equipamento' ? equipamentoInput() : multidisciplinarInput()
      tokens.push((await createReservation(formId, input, user)).token)
    }
    expect(tokens).toEqual(['EQP-1', 'LAB-1', 'EQP-2'])
  })

  it('avisa quem pediu, com cópia no fórum, e quem avalia', async () => {
    await createReservation('equipamento', equipamentoInput(), user)
    expect(notifier.events).toEqual([
      expect.objectContaining({
        trigger: 'reservation.created',
        to: user,
        cc: ['ti@empresa.com.br'],
        formId: 'equipamento',
        values: expect.objectContaining({
          code: 'EQP-1',
          date: '10/03/2026',
          status: 'Aguardando Confirmação',
          requester: 'Ana Souza',
        }),
      }),
      expect.objectContaining({
        trigger: 'reservation.review_requested',
        to: { editorsOf: 'equipamento' },
      }),
    ])
  })

  it('sem fórum, ninguém recebe cópia, e o turno vai no e-mail', async () => {
    await createReservation('laboratorio', informaticaInput(), user)
    expect(notifier.events[0]).not.toHaveProperty('cc')
    expect(notifier.events[0].values).toMatchObject({
      shift: 'Matutino',
      start: '07:00',
      end: '12:00',
      'answers.shift': expect.stringContaining('Matutino'),
    })
  })

  it('guarda o roteiro e recusa arquivo que só finge ser PDF', async () => {
    await createReservation('multidisciplinar', multidisciplinarInput(), user)
    expect(reservations.items[0].attachment).toMatchObject({
      fileName: 'roteiro.pdf',
      content: expect.any(Uint8Array),
    })
    const roteiro = new File(['<html>'], 'roteiro.pdf', {
      type: 'application/pdf',
    })
    await expect(
      createReservation(
        'multidisciplinar',
        multidisciplinarInput({ roteiro }),
        user,
      ),
    ).rejects.toMatchObject({ fields: { roteiro: expect.any(String) } })
  })

  it('recusa formulário desativado ou que não existe', async () => {
    forms.items[0].isActive = false
    await expect(
      createReservation('laboratorio', informaticaInput(), user),
    ).rejects.toMatchObject({ status: 404 })
    await expect(
      createReservation('inventado', {}, user),
    ).rejects.toMatchObject({ status: 404 })
  })
})

describe('ambiente ocupado', () => {
  it('bloqueia o mesmo laboratório no turno e libera os outros', async () => {
    await createReservation('laboratorio', informaticaInput(), user)
    await expect(
      createReservation('laboratorio', informaticaInput(), user),
    ).rejects.toMatchObject({ status: 409 })
    await createReservation(
      'laboratorio',
      informaticaInput({ room: 'Laboratório de Informática 2' }),
      user,
    )
    await expect(
      listBusyRooms('laboratorio', { date: '2026-03-10' }),
    ).resolves.toEqual({
      busyRooms: [
        {
          room: 'Laboratório de Informática 1',
          shift: getShiftSlot('matutino'),
        },
        {
          room: 'Laboratório de Informática 2',
          shift: getShiftSlot('matutino'),
        },
      ],
    })
    await expect(
      listBusyRooms('laboratorio', { date: '2026-02-30' }),
    ).rejects.toMatchObject({ status: 400 })
  })

  it('com bloqueio por turno, o mesmo laboratório serve em outro turno', async () => {
    await createReservation('multidisciplinar', multidisciplinarInput(), user)
    await createReservation(
      'multidisciplinar',
      multidisciplinarInput({ shift: 'matutino' }),
      user,
    )
    await expect(
      createReservation('multidisciplinar', multidisciplinarInput(), user),
    ).rejects.toMatchObject({
      status: 409,
    })
  })
})

it('pedido antigo, sem turno, segura o espaço o dia todo', async () => {
  const { token } = await createReservation(
    'laboratorio',
    informaticaInput(),
    user,
  )
  reservations.items[0].answers = []
  await expect(
    createReservation(
      'laboratorio',
      informaticaInput({ shift: 'noturno' }),
      user,
    ),
  ).rejects.toMatchObject({ status: 409 })
  await review.changeReservationStatus(token, { status: 'CONFIRMADO' }, admin)
  expect(reservations.items[0].labSlot).toBe(
    'laboratorio|2026-03-10|Laboratório de Informática 1',
  )
})

it('turno recriado com outro código não reserva duas vezes o mesmo horário', async () => {
  await createReservation('laboratorio', informaticaInput(), user)
  shifts.items[0] = { ...shifts.items[0], id: 'manha', endsAt: '11:00' }
  await expect(
    createReservation(
      'laboratorio',
      informaticaInput({ shift: 'manha' }),
      user,
    ),
  ).rejects.toMatchObject({ status: 409 })
})

describe('envio repetido', () => {
  const KEY = 'envio-1234567890'

  it('devolve o mesmo pedido, com um e-mail e um registro só', async () => {
    const first = await createReservation(
      'equipamento',
      equipamentoInput(),
      user,
      KEY,
    )
    await expect(
      createReservation('equipamento', equipamentoInput(), user, KEY),
    ).resolves.toEqual(first)
    expect(reservations.items).toHaveLength(1)
    expect(
      notifier.events.filter(
        ({ trigger }) => trigger === 'reservation.created',
      ),
    ).toHaveLength(1)
    expect(audit.records).toHaveLength(1)
  })

  it('vale também quando os dois chegam juntos', async () => {
    const results = await Promise.all(
      [1, 2, 3].map(() =>
        createReservation('laboratorio', informaticaInput(), user, KEY),
      ),
    )
    expect(new Set(results.map(({ token }) => token)).size).toBe(1)
    expect(reservations.items).toHaveLength(1)
  })

  it('a chave de uma pessoa não alcança o pedido de outra', async () => {
    await createReservation('laboratorio', informaticaInput(), user, KEY)
    await expect(
      createReservation(
        'laboratorio',
        informaticaInput(),
        { ...user, id: 'bia' },
        KEY,
      ),
    ).rejects.toMatchObject({
      status: 409,
      message: expect.stringContaining('não está mais disponível'),
    })
  })
})

describe('administrar pedidos', () => {
  beforeEach(async () => {
    await createReservation('laboratorio', informaticaInput(), user)
    await createReservation('equipamento', equipamentoInput(), user)
    audit.records.length = 0
  })

  it('o editor só vê os formulários dele e o administrador vê tudo', async () => {
    expect(await review.listManagedReservations(editor)).toHaveLength(1)
    expect(
      await review.listManagedReservations({ ...editor, formIds: [] }),
    ).toHaveLength(0)
    expect(await review.listManagedReservations(admin)).toHaveLength(2)
  })

  it.each<[string, SessionUser, string]>([
    ['professor', user, 'IT-1'],
    ['professor que já foi editor', { ...editor, role: 'PROFESSOR' }, 'IT-1'],
    ['editor de outro formulário', editor, 'EQP-2'],
  ])('%s não muda o status', async (_, person, token) => {
    await expect(
      review.changeReservationStatus(token, { status: 'CONFIRMADO' }, person),
    ).rejects.toMatchObject({
      status: 404,
    })
    expect(audit.records).toHaveLength(0)
  })

  it('confirma e deixa na auditoria', async () => {
    await expect(
      review.changeReservationStatus('IT-1', { status: 'CONFIRMADO' }, editor),
    ).resolves.toEqual({
      status: 'Confirmado',
    })
    expect(audit.records).toEqual([
      expect.objectContaining({
        actor: editor,
        action: 'PEDIDO_STATUS',
        target: 'IT-1',
        details: 'De Aguardando Confirmação para Confirmado',
        ownerId: 'ana',
        data: expect.objectContaining({
          code: 'IT-1',
          status: 'Confirmado',
          previousStatus: 'Aguardando Confirmação',
        }),
      }),
    ])
    await review.changeReservationStatus(
      'IT-1',
      { status: 'CONFIRMADO' },
      editor,
    )
    expect(audit.records).toHaveLength(1)
    await expect(
      review.changeReservationStatus('IT-1', { status: 'X' }, editor),
    ).rejects.toMatchObject({
      status: 400,
    })
  })

  it('cada decisão avisa quem pediu, uma vez só', async () => {
    notifier.events.length = 0
    for (const status of [
      'CONFIRMADO',
      'CONFIRMADO',
      'NEGADO',
      'AGUARDANDO_CONFIRMACAO',
    ])
      await review.changeReservationStatus('IT-1', { status }, editor)
    expect(notifier.events.map(({ trigger }) => trigger)).toEqual([
      'reservation.confirmed',
      'reservation.denied',
      'reservation.reopened',
    ])
    expect(notifier.events[1]).toMatchObject({
      to: { email: 'ana@empresa.com.br' },
      formId: 'laboratorio',
      values: {
        status: 'Negado',
        previousStatus: 'Confirmado',
        reviewer: 'Edu',
      },
    })
  })

  it('negar solta o laboratório, e não dá para voltar atrás se outro já pegou', async () => {
    await review.changeReservationStatus('IT-1', { status: 'NEGADO' }, editor)
    expect(reservations.items[0].labSlot).toBeNull()
    await createReservation('laboratorio', informaticaInput(), user)
    await expect(
      review.changeReservationStatus('IT-1', { status: 'CONFIRMADO' }, editor),
    ).rejects.toMatchObject({
      status: 409,
    })
  })
})

describe('convite da agenda', () => {
  const decide = (status: string) =>
    review.changeReservationStatus('IT-1', { status }, admin)

  beforeEach(async () => {
    await createReservation('laboratorio', informaticaInput(), user)
  })

  it('confirmar põe o convite na fila uma vez, e negar pede para cancelar', async () => {
    await decide('CONFIRMADO')
    await decide('CONFIRMADO')
    expect(calendarEvents.events).toHaveLength(1)
    expect(syncLater).toHaveBeenCalledTimes(1)
    await decide('NEGADO')
    expect(syncLater).toHaveBeenCalledTimes(2)
    expect(syncLater).toHaveBeenLastCalledWith('IT-1')
  })

  it.each<[string, () => void]>([
    ['sem a agenda configurada', () => (calendar.isConfigured = false)],
    [
      'com o convite desligado',
      () => (calendarEvents.template.isActive = false),
    ],
    ['para uma data que já passou', () => (today = '2026-03-11')],
  ])('%s, confirma sem convidar', async (_, prepare) => {
    prepare()
    await expect(decide('CONFIRMADO')).resolves.toEqual({
      status: 'Confirmado',
    })
    await decide('NEGADO')
    expect(syncLater).not.toHaveBeenCalled()
    expect(calendarEvents.events).toHaveLength(0)
  })
})
