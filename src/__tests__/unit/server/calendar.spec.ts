import type { Person, SessionUser } from '@/types/user.types'
import type { CalendarInvite } from '@/server/ports/calendar.port'
import type { UserAccount } from '@/server/ports/user.repository.port'
import { partial } from '../../support/partial'
import {
  createFakeAudit,
  createFakeCalendar,
  createFakeCalendarEvents,
  createFakeReservations,
  createFakeTransaction,
  createFakeUsers,
} from '../../support/fakes'
import { shiftAnswer } from '../../support/shifts'
import { DEFAULT_INVITE } from '@/constants/invite.constants'
import { createMicrosoftCalendar } from '@/server/microsoft/microsoft-calendar'
import { createCalendarSync } from '@/server/use-cases/calendar/sync-calendar.use-case'
import { createInviteUseCases } from '@/server/use-cases/admin/manage-invite.use-case'

const TOKEN = 'IT-1'

describe('sincronizar um pedido com a agenda', () => {
  let calendar: ReturnType<typeof createFakeCalendar>
  let calendarEvents: ReturnType<typeof createFakeCalendarEvents>
  let reservations: ReturnType<typeof createFakeReservations>
  let sync: ReturnType<typeof createCalendarSync>
  const setStatus = (status: 'CONFIRMADO' | 'NEGADO') => {
    reservations.items[0].status = status
    return status === 'CONFIRMADO'
      ? calendarEvents.queue(TOKEN)
      : calendarEvents.requeue(TOKEN)
  }

  beforeEach(async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    calendar = createFakeCalendar()
    calendarEvents = createFakeCalendarEvents()
    reservations = createFakeReservations()
    const editor = { role: 'EDITOR' as const, formIds: ['laboratorio'] }
    sync = createCalendarSync({
      calendar,
      calendarEvents,
      reservations,
      users: createFakeUsers([
        { id: 'edu', name: 'Edu', email: 'edu@empresa.com.br', ...editor },
        {
          id: 'ana',
          name: 'Ana Souza',
          email: 'ANA@empresa.com.br',
          ...editor,
        },
        partial<UserAccount>({ id: 'adm', name: 'Adm', role: 'ADMIN' }),
      ]),
      appUrl: 'https://spaceflow.test',
      delays: [0, 0],
    })
    await reservations.create({
      token: TOKEN,
      date: '2026-03-10',
      room: 'Sala <1>',
      answers: [
        shiftAnswer('noturno'),
        { id: 'tema', label: 'Tema', value: 'Ossos & músculos' },
      ],
      formId: 'laboratorio',
      userId: 'ana',
      labSlot: null,
      idempotencyKey: null,
    })
    await setStatus('CONFIRMADO')
  })
  afterEach(() => vi.restoreAllMocks())

  it('convida quem pediu como obrigatório e os outros editores como opcionais', async () => {
    await sync.syncCalendar(TOKEN)
    expect(calendar.invites).toHaveLength(1)
    const [invite] = calendar.invites
    expect(invite).toMatchObject({
      key: 'convite-1',
      title: '[SpaceFlow] Sala <1>',
      location: 'Sala <1>',
      startsAt: '2026-03-10T22:00:00',
      endsAt: '2026-03-11T01:00:00',
      required: [{ email: 'ana@empresa.com.br' }],
    })
    expect(invite.optional.map(({ email }) => email)).toEqual([
      'edu@empresa.com.br',
    ])
    expect(invite.html).toContain('Sala &lt;1&gt;<br>')
    expect(invite.html).toContain('das 19:00 às 22:00 (Noturno)')
    expect(invite.html).toContain('Tema: Ossos &amp; músculos')
    expect(invite.html).toContain(
      '<a href="https://spaceflow.test/solicitacoes">',
    )
    expect(calendarEvents.events[0]).toMatchObject({
      status: 'CRIADO',
      externalId: 'evento-1',
    })

    await sync.syncCalendar(TOKEN)
    expect(calendar.invites).toHaveLength(1)
  })

  it('negar cancela o evento, e confirmar de novo cria outro', async () => {
    await sync.syncCalendar(TOKEN)
    await setStatus('NEGADO')
    await sync.syncCalendar(TOKEN)
    expect(calendar.cancelled).toEqual(['evento-1'])
    expect(calendarEvents.events).toHaveLength(0)
    await setStatus('CONFIRMADO')
    await sync.syncCalendar(TOKEN)
    expect(calendar.invites.map(({ key }) => key)).toEqual([
      'convite-1',
      'convite-2',
    ])
  })

  it('negado enquanto o convite saía: o evento criado é cancelado', async () => {
    const { create } = calendar
    calendar.create = async (...args) => {
      await setStatus('NEGADO')
      await sync.syncCalendar(TOKEN)
      return create(...args)
    }
    await sync.syncCalendar(TOKEN)
    expect(calendar.cancelled).toEqual(['evento-1'])
    expect(calendarEvents.events).toHaveLength(0)
  })

  it('tenta de novo, guarda o motivo da falha e o reenvio resolve', async () => {
    const { create } = calendar
    const failing = vi.fn(async () => Promise.reject(new Error('fora do ar')))
    calendar.create = failing
    await sync.syncCalendar(TOKEN)
    expect(failing).toHaveBeenCalledTimes(2)
    expect(calendarEvents.events[0]).toMatchObject({
      status: 'FALHOU',
      error: 'fora do ar',
    })
    await expect(sync.resendInvite(TOKEN)).rejects.toMatchObject({
      status: 502,
      message: 'fora do ar',
    })
    calendar.create = create
    await sync.resendInvite(TOKEN)
    expect(calendarEvents.events[0].status).toBe('CRIADO')
  })

  it('cancela vários e não para no primeiro erro', async () => {
    const { cancel } = calendar
    calendar.cancel = async (id) =>
      id === 'a' ? Promise.reject(new Error('fora')) : cancel(id)
    await sync.cancelInvites(['a', 'b'])
    expect(calendar.cancelled).toEqual(['b'])
    expect(console.error).toHaveBeenCalledOnce()
  })
})

describe('personalizar o convite', () => {
  it('salva e conta na auditoria o que mudou', async () => {
    const calendarEvents = createFakeCalendarEvents()
    const audit = createFakeAudit()
    const { saveInvite } = createInviteUseCases({
      transaction: createFakeTransaction({ calendarEvents, audit }),
    })
    const admin = partial<Person & SessionUser>({ id: 'adm', name: 'Adm' })
    const invite = { ...DEFAULT_INVITE, title: '{{code}}', isActive: false }
    await saveInvite(invite, admin)
    expect(calendarEvents.template).toEqual(invite)
    expect(audit.records[0]).toMatchObject({
      action: 'CONVITE_ALTERADO',
      details: 'Desligado. Mudou o título',
    })
    await expect(
      saveInvite({ ...invite, title: '{{senha}}' }, admin),
    ).rejects.toMatchObject({ status: 400 })
  })
})

describe('Microsoft Graph', () => {
  const invite: CalendarInvite = {
    title: '[SpaceFlow] Sala 1',
    html: 'Oi',
    location: 'Sala 1',
    startsAt: '2026-03-10T10:00:00',
    endsAt: '2026-03-10T15:00:00',
    required: [{ name: 'Ana', email: 'ana@empresa.com.br' }],
    optional: [{ name: 'Edu', email: 'edu@empresa.com.br' }],
  }
  function setup(status = 201, tokenStatus = 200) {
    let time = 0
    const calls: { url: string; options: RequestInit }[] = []
    const fetch = vi.fn(async (url: unknown, options: RequestInit = {}) => {
      calls.push({ url: String(url), options })
      return String(url).endsWith('/token')
        ? Response.json(
            { access_token: 'chave', expires_in: 3600 },
            { status: tokenStatus },
          )
        : Response.json({ id: 'evento/1' }, { status })
    })
    const calendar = createMicrosoftCalendar({
      isConfigured: true,
      organizerEmail: 'agenda@empresa.com.br',
      clientId: 'app',
      clientSecret: 'segredo',
      tenant: 'empresa.com.br',
      loginUrl: 'https://login.test',
      graphUrl: 'https://graph.test',
      fetch,
      now: () => time,
    })
    return { calendar, calls, advance: (value: number) => (time += value) }
  }

  it('cria o evento na caixa do organizador, com os dois tipos de convidado', async () => {
    const { calendar, calls } = setup()
    await expect(calendar.create(invite, 'convite-1')).resolves.toBe('evento/1')
    const [login, creation] = calls
    expect(login.url).toBe(
      'https://login.test/empresa.com.br/oauth2/v2.0/token',
    )
    expect(Object.fromEntries(login.options.body as URLSearchParams)).toEqual({
      client_id: 'app',
      client_secret: 'segredo',
      grant_type: 'client_credentials',
      scope: 'https://graph.test/.default',
    })
    expect(creation.url).toBe(
      'https://graph.test/v1.0/users/agenda%40empresa.com.br/events',
    )
    expect(creation.options.headers).toMatchObject({
      Authorization: 'Bearer chave',
    })
    expect(JSON.parse(String(creation.options.body))).toMatchObject({
      subject: '[SpaceFlow] Sala 1',
      start: { dateTime: '2026-03-10T10:00:00', timeZone: 'UTC' },
      attendees: [
        { type: 'required', emailAddress: { address: 'ana@empresa.com.br' } },
        { type: 'optional', emailAddress: { address: 'edu@empresa.com.br' } },
      ],
      transactionId: 'convite-1',
    })
  })

  it('reaproveita o token até perto de vencer', async () => {
    const { calendar, calls, advance } = setup()
    const countLogins = () =>
      calls.filter(({ url }) => url.endsWith('/token')).length
    await calendar.create(invite, 'a')
    await calendar.cancel('evento/1')
    expect(calls.at(-1)?.url).toMatch(/\/events\/evento%2F1\/cancel$/)
    expect(countLogins()).toBe(1)
    advance(3_550_000)
    await calendar.create(invite, 'b')
    expect(countLogins()).toBe(2)
  })

  it.each([
    [403, 200, /Calendars\.ReadWrite/],
    [404, 200, /caixa de correio/],
    [500, 200, /respondeu 500/],
    [201, 401, /segredo e o tenant/],
  ])('explica o erro %i', async (status, tokenStatus, message) => {
    const { calendar } = setup(status, tokenStatus)
    await expect(calendar.create(invite, 'a')).rejects.toThrow(message)
  })

  it('cancelar um evento que não existe mais não é erro', async () => {
    await expect(setup(404).calendar.cancel('x')).resolves.toBeUndefined()
    await expect(setup(500).calendar.cancel('x')).rejects.toThrow(/500/)
  })
})
