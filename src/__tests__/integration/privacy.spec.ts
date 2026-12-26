import { container } from '@/server/container'
import { getPrisma } from '@/server/database/prisma'
import { DELETED_ACCOUNT } from '@/server/use-cases/privacy/manage-personal-data.use-case'
import { equipamentoInput } from '../support/reservation-inputs'
import { createPerson } from './support/people'

const prisma = getPrisma()
const date = `${new Date().getUTCFullYear() + 1}-05-11`
const DAY_IN_MS = 24 * 60 * 60 * 1000

it('exporta só o que é da própria pessoa', async () => {
  const [ana, bia] = await Promise.all([
    createPerson('Ana'),
    createPerson('Bia'),
  ])
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ date }),
    ana,
  )
  await container.createReservation(
    'equipamento',
    equipamentoInput({ date }),
    bia,
  )
  const file = await container.exportPersonalData(ana)
  expect(file.account).toMatchObject({
    name: ana.name,
    email: ana.email,
    photo: 'data:image/png;base64,AQID',
  })
  expect(file.reservations.map((order) => order.token)).toEqual([token])
  expect(file.activity).toEqual([
    expect.objectContaining({ action: 'PEDIDO_CRIADO', target: token }),
  ])
  expect(JSON.stringify(file)).not.toContain(bia.email)
})

it('excluir a conta apaga os dados e deixa o histórico sem nome', async () => {
  const [ana, admin] = await Promise.all([
    createPerson('Ana'),
    createPerson('Rita', 'ADMIN'),
  ])
  const webhook = {
    url: 'https://exemplo.test',
    secret: 's',
    actions: [],
    personId: null,
  }
  await prisma.webhook.create({
    data: { ...webhook, name: 'parado', isActive: false },
  })
  const { id: webhookId } = await prisma.webhook.findFirstOrThrow({
    where: { name: 'parado' },
  })
  const deliver = (person: typeof ana) =>
    container.webhooks.createDelivery({
      webhookId,
      event: 'reservation.created',
      payload: {
        event: 'reservation.created',
        description: '',
        occurredAt: '',
        actor: { id: person.id, name: person.name, email: person.email },
        target: '',
        details: '',
        data: {},
      },
    })
  await deliver(ana)
  const kept = await deliver(admin)
  await container.createReservation(
    'equipamento',
    equipamentoInput({ date }),
    ana,
  )
  await container.setUserAccess(
    ana.id,
    { role: 'EDITOR', formIds: ['equipamento'] },
    admin,
  )

  await container.deleteAccount(ana)

  expect(await container.users.findById(ana.id)).toBeNull()
  expect(await container.users.findPhoto(ana.id)).toBeNull()
  expect(await container.reservations.listByUser(ana.id)).toEqual([])
  expect(
    (await container.webhooks.listDeliveries(webhookId)).map(({ id }) => id),
  ).toEqual([kept.id])
  const everything = JSON.stringify(await prisma.auditLog.findMany())
  expect(everything).not.toContain(ana.name)
  expect(everything).not.toContain(ana.email)
  expect(
    (await container.audit.list({ page: 1, action: 'CONTA_EXCLUIDA' })).logs[0],
  ).toMatchObject({
    actorName: DELETED_ACCOUNT,
    actorEmail: '',
  })
})

it('o único administrador não consegue se excluir', async () => {
  await prisma.user.updateMany({
    where: { role: 'ADMIN' },
    data: { role: 'PROFESSOR' },
  })
  const admin = await createPerson('Rita', 'ADMIN')
  await expect(container.deleteAccount(admin)).rejects.toMatchObject({
    status: 409,
  })
  expect(await container.users.findById(admin.id)).not.toBeNull()
  await createPerson('Outra', 'ADMIN')
  await container.deleteAccount(admin)
  expect(await container.users.findById(admin.id)).toBeNull()
})

it('apaga o histórico que passou do prazo e mantém o resto', async () => {
  const person = await createPerson()
  const create = (days: number) =>
    prisma.auditLog.create({
      data: {
        action: 'LOGIN',
        target: `registro de ${days} dias`,
        actorName: person.name,
        actorEmail: person.email,
        createdAt: new Date(Date.now() - days * DAY_IN_MS),
      },
    })
  await Promise.all([create(400), create(300)])
  await container.deleteExpiredRecords()
  const { logs } = await container.audit.list({
    page: 1,
    search: 'registro de',
  })
  expect(logs.map(({ target }) => target)).toEqual(['registro de 300 dias'])
})
