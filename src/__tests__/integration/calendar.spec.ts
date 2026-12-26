import { container } from '@/server/container'
import { getPrisma } from '@/server/database/prisma'
import { DEFAULT_INVITE } from '@/constants/invite.constants'
import { equipamentoInput } from '../support/reservation-inputs'
import { createPerson } from './support/people'

const events = container.calendarEvents
const data = `${new Date().getUTCFullYear() + 1}-05-12`

it('guarda o texto personalizado e devolve o padrão enquanto ninguém mudou', async () => {
  await expect(events.getTemplate()).resolves.toEqual({
    isActive: true,
    ...DEFAULT_INVITE,
  })
  const admin = await createPerson('Rita', 'ADMIN')
  const invite = { isActive: false, title: '{{codigo}}', description: 'Oi' }
  await container.saveInvite(invite, admin)
  await expect(events.getTemplate()).resolves.toEqual(invite)
  await expect(container.notices.isBoardActive()).resolves.toBe(true)
  await container.saveInvite({ isActive: true, ...DEFAULT_INVITE }, admin)
})

it('acompanha o convite de um pedido do início ao fim', async () => {
  const [person, editor] = await Promise.all([
    createPerson(),
    createPerson('Edu', 'EDITOR', ['equipamento']),
  ])
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ data }),
    person,
  )
  await expect(events.requeue(token)).resolves.toBe(false)
  await Promise.all([events.queue(token), events.queue(token)]).catch(() => {})
  const event = await events.findByToken(token)
  expect(await getPrisma().calendarEvent.count()).toBe(1)

  await events.markFailed(event!.id, 'fora do ar')
  expect(await events.listProblems()).toEqual([
    expect.objectContaining({
      token,
      data,
      status: 'FALHOU',
      error: 'fora do ar',
    }),
  ])
  await expect(events.markCreated(event!.id, 'evento-1')).resolves.toBe(true)
  expect(await events.listProblems()).toEqual([])
  expect(await events.listUpcomingByUser(person.id, data)).toEqual(['evento-1'])
  expect(
    (await container.users.listEditors('equipamento')).map(({ id }) => id),
  ).toContain(editor.id)

  await events.remove(event!.id)
  await expect(events.markCreated(event!.id, 'evento-2')).resolves.toBe(false)
})

it('sem a agenda configurada, confirmar funciona e não deixa convite parado', async () => {
  const [person, admin] = await Promise.all([
    createPerson(),
    createPerson('Rita', 'ADMIN'),
  ])
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ data }),
    person,
  )
  await container.changeReservationStatus(
    token,
    { status: 'CONFIRMADO' },
    admin,
  )
  await expect(events.findByToken(token)).resolves.toBeNull()
})
