import { partial } from '../../support/partial'
import {
  createFakeAudit,
  createFakeShifts,
  createFakeTransaction,
} from '../../support/fakes'
import type { Person } from '@/types/user.types'
import { createShiftUseCases } from '@/server/use-cases/admin/manage-shifts.use-case'

const admin = partial<Person>({ id: 'adm', name: 'Adm' })
const input = (changes?: object) => ({
  name: 'Intermediário',
  startsAt: '17:00',
  endsAt: '19:00',
  isActive: true,
  ...changes,
})
let shifts: ReturnType<typeof createFakeShifts>
let audit: ReturnType<typeof createFakeAudit>
let useCases: ReturnType<typeof createShiftUseCases>

beforeEach(() => {
  shifts = createFakeShifts()
  audit = createFakeAudit()
  useCases = createShiftUseCases({
    transaction: createFakeTransaction({ shifts, audit }),
  })
})

it('cria um turno que encosta nos vizinhos e deixa na auditoria', async () => {
  await useCases.createShift(input(), admin)
  expect(shifts.items).toHaveLength(4)
  expect(audit.records).toEqual([
    expect.objectContaining({
      action: 'TURNO_CRIADO',
      target: 'Intermediário (17:00 às 19:00)',
    }),
  ])
})

it.each([
  ['sem nome', { name: ' ' }, 'name'],
  ['com nome repetido', { name: 'noturno' }, 'name'],
  ['com hora inválida', { startsAt: '25:00' }, 'startsAt'],
  ['que termina antes de começar', { endsAt: '16:00' }, 'endsAt'],
  ['em cima de outro', { startsAt: '16:59' }, 'startsAt'],
])('recusa turno %s', async (_, changes, field) => {
  await expect(
    useCases.createShift(input(changes), admin),
  ).rejects.toMatchObject({
    status: 400,
    fields: { [field]: expect.any(String) },
  })
  expect(shifts.items).toHaveLength(3)
})

it('desligado, pode ficar em cima de outro, mas não liga assim', async () => {
  const overlapping = { startsAt: '08:00', endsAt: '10:00' }
  await useCases.createShift(input({ ...overlapping, isActive: false }), admin)
  await expect(
    useCases.updateShift('turno-4', input(overlapping), admin),
  ).rejects.toMatchObject({ status: 400 })
})

it('renomeia, muda o horário e conta o que mudou', async () => {
  await useCases.updateShift(
    'noturno',
    input({ name: 'Noite', startsAt: '18:30', endsAt: '22:00' }),
    admin,
  )
  expect(shifts.items[2]).toMatchObject({ name: 'Noite', startsAt: '18:30' })
  expect(audit.records[0]).toMatchObject({
    action: 'TURNO_ALTERADO',
    target: 'Noite',
    details: 'Antes: Noturno. De 19:00 às 22:00 para 18:30 às 22:00',
  })
  await expect(
    useCases.updateShift('nenhum', input(), admin),
  ).rejects.toMatchObject({ status: 404 })
})

it('sempre sobra um turno ativo', async () => {
  await useCases.deleteShift('matutino', admin)
  await useCases.updateShift(
    'vespertino',
    { ...shifts.items[0], isActive: false },
    admin,
  )
  await expect(useCases.deleteShift('noturno', admin)).rejects.toMatchObject({
    status: 409,
  })
  await expect(
    useCases.updateShift(
      'noturno',
      { ...shifts.items[1], isActive: false },
      admin,
    ),
  ).rejects.toMatchObject({ status: 409 })
})
