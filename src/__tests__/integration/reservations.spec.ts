import { container } from '@/server/container'
import { getPrisma } from '@/server/database/prisma'
import {
  equipamentoInput,
  informaticaInput,
  multidisciplinarInput,
} from '../support/reservation-inputs'
import { createPerson } from './support/people'

const prisma = getPrisma()
let day = 1
const nextDate = () => {
  const date = new Date(Date.UTC(new Date().getUTCFullYear() + 1, 2, day++))
  while ([0, 6].includes(date.getUTCDay()))
    date.setUTCDate(date.getUTCDate() + 1)
  day = date.getUTCDate() + 1
  return date.toISOString().slice(0, 10)
}

it('só um pedido fica com a sala quando dez pessoas pedem ao mesmo tempo', async () => {
  const date = nextDate()
  const people = await Promise.all(
    Array.from({ length: 10 }, () => createPerson()),
  )
  const results = await Promise.allSettled(
    people.map((person) =>
      container.createReservation(
        'laboratorio',
        informaticaInput({ date }),
        person,
      ),
    ),
  )
  expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  for (const result of results) {
    if (result.status === 'rejected')
      expect(result.reason).toMatchObject({ status: 409 })
  }
  expect(
    await prisma.reservation.count({
      where: { formId: 'laboratorio', date: new Date(date) },
    }),
  ).toBe(1)
})

it('o mesmo envio repetido cria um pedido só, mesmo ao mesmo tempo', async () => {
  const person = await createPerson()
  const input = equipamentoInput({ date: nextDate() })
  const send = () =>
    container.createReservation(
      'equipamento',
      input,
      person,
      'chave-do-envio-0001',
    )
  const tokens = (await Promise.all([send(), send(), send()])).map(
    ({ token }) => token,
  )
  tokens.push((await send()).token)
  expect(new Set(tokens).size).toBe(1)
  expect(await container.reservations.listByUser(person.id)).toHaveLength(1)
})

it('se a auditoria falha, o pedido é desfeito e o número não é gasto', async () => {
  const person = await createPerson()
  const counter = () =>
    prisma.reservationCounter.findUnique({ where: { prefix: 'EQP' } })
  const before = await counter()
  const ghost = { ...person, name: null as unknown as string }
  await expect(
    container.createReservation(
      'equipamento',
      equipamentoInput({ date: nextDate() }),
      ghost,
    ),
  ).rejects.toThrow()
  expect(await container.reservations.listByUser(person.id)).toEqual([])
  expect(await counter()).toEqual(before)
})

it('guarda o roteiro e respeita os turnos do laboratório', async () => {
  const date = nextDate()
  const person = await createPerson()
  const { token } = await container.createReservation(
    'multidisciplinar',
    multidisciplinarInput({ date }),
    person,
  )
  const script = await container.reservations.findScript(token)
  expect(script).toMatchObject({
    fileName: 'roteiro.pdf',
    contentType: 'application/pdf',
  })
  expect(Buffer.from(script?.content ?? []).toString()).toContain('%PDF')
  expect(
    (await container.listBusyRooms('multidisciplinar', { date })).busyRooms,
  ).toHaveLength(1)
  await expect(
    container.createReservation(
      'multidisciplinar',
      multidisciplinarInput({ date }),
      person,
    ),
  ).rejects.toMatchObject({ status: 409 })
  await expect(
    container.createReservation(
      'multidisciplinar',
      multidisciplinarInput({ date, shift: 'matutino' }),
      person,
    ),
  ).resolves.toHaveProperty('token')
})

it('negar libera a sala, e voltar atrás é recusado se outra pessoa já pegou', async () => {
  const date = nextDate()
  const [first, second, editor] = await Promise.all([
    createPerson(),
    createPerson('Bia'),
    createPerson('Edu', 'EDITOR', ['laboratorio']),
  ])
  const { token } = await container.createReservation(
    'laboratorio',
    informaticaInput({ date }),
    first,
  )
  await container.changeReservationStatus(token, { status: 'NEGADO' }, editor)
  await container.createReservation(
    'laboratorio',
    informaticaInput({ date }),
    second,
  )
  await expect(
    container.changeReservationStatus(token, { status: 'CONFIRMADO' }, editor),
  ).rejects.toMatchObject({ status: 409 })
  const [order] = await container.reservations.listByUser(first.id)
  expect(order.status).toBe('Negado')
})

it('o editor só alcança os pedidos dos formulários dele', async () => {
  const person = await createPerson()
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ date: nextDate() }),
    person,
  )
  const editor = await createPerson('Edu', 'EDITOR', ['laboratorio'])
  await expect(
    container.changeReservationStatus(token, { status: 'CONFIRMADO' }, editor),
  ).rejects.toMatchObject({
    status: 404,
  })
  expect(
    (await container.listManagedReservations(editor)).map((item) => item.token),
  ).not.toContain(token)
  const admin = await createPerson('Rita', 'ADMIN')
  expect(
    (await container.listManagedReservations(admin)).map((item) => item.token),
  ).toContain(token)
  const overview = await container.getManagementOverview(admin)
  expect(overview).toBeTruthy()
})

it('texto com SQL é tratado como texto', async () => {
  const attack = `x'); DROP TABLE "Reservation"; --`
  const person = await createPerson()
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ date: nextDate(), room: attack }),
    person,
  )
  const [saved] = await container.reservations.listByUser(person.id)
  expect(saved).toMatchObject({ token, room: attack })

  const always = `' OR '1'='1`
  expect(await container.reservations.findScript(always)).toBeNull()
  expect(await container.reservations.listByTokens([always])).toEqual([])
  expect(await container.users.findByEmail(always)).toBeNull()
  expect(
    (await container.audit.list({ page: 1, search: always })).logs,
  ).toEqual([])
  expect(
    (await container.audit.list({ page: 1, search: 'DROP TABLE' })).total,
  ).toBe(1)
})
