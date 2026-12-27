import { container } from '@/server/container'
import { seedForms } from '../support/forms'
import { createPerson } from './support/people'

vi.stubEnv('NODE_ENV', 'production')

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)
const image = () => new File([PNG], 'foto.png', { type: 'image/png' })

const notice = {
  category: 'AVISO',
  title: 'Manutenção',
  description: 'Sala fechada',
  author: 'TI',
  isUrgent: false,
  isActive: true,
  publishOn: '',
  expiresOn: '',
}

it('o mural mostra o que mudou na hora, apesar do cache', async () => {
  const admin = await createPerson('Rita', 'ADMIN')
  const list = () => container.notices.listActive(20)
  const before = (await list()).length
  await container.createNotice(notice, admin)
  const created = (await list()).find(({ title }) => title === notice.title)
  expect(await list()).toHaveLength(before + 1)
  expect(created).toBeDefined()
  const id = created?.id ?? ''
  await container.updateNotice(id, { ...notice, title: 'Mudou' }, admin)
  expect((await list()).map(({ title }) => title)).toContain('Mudou')
  await container.setBoardActive({ isActive: false }, admin)
  expect(await container.notices.isBoardActive()).toBe(false)
  await container.setBoardActive({ isActive: true }, admin)
  expect(await container.notices.isBoardActive()).toBe(true)
  await container.deleteNotice(id, admin)
  expect(await list()).toHaveLength(before)
  expect(
    (await container.notices.listAll()).some((item) => item.id === id),
  ).toBe(false)
})

it('cria e altera um formulário, sem aceitar endereço repetido', async () => {
  const admin = await createPerson('Rita', 'ADMIN')
  const form = {
    ...seedForms()[0],
    id: 'sala-nova',
    name: 'Sala nova',
    isActive: true,
  }
  await container.createForm(form, admin)
  await expect(container.createForm(form, admin)).rejects.toMatchObject({
    status: 409,
  })
  await container.updateForm(
    form.id,
    { ...form, name: 'Outro nome', isActive: false },
    admin,
  )
  expect(await container.forms.findById(form.id)).toMatchObject({
    name: 'Outro nome',
    isActive: false,
  })
  expect(
    (await container.forms.listActive()).some(({ id }) => id === form.id),
  ).toBe(false)
  expect(
    (await container.forms.listAll()).some(({ id }) => id === form.id),
  ).toBe(true)
})

it('o comunicado aparece uma vez para quem deve ver, com a imagem', async () => {
  const [admin, person] = await Promise.all([
    createPerson('Rita', 'ADMIN'),
    createPerson(),
  ])
  const announcement = {
    title: 'Boas-vindas',
    description: 'Olá',
    audience: 'PROFESSORES',
    startsOn: '',
    endsOn: '',
    isActive: true,
  }
  await container.createAnnouncement(announcement, image(), admin)
  const [pending] = await container.listPendingAnnouncements(person)
  expect(pending).toMatchObject({ title: 'Boas-vindas' })
  expect(
    await container.getAnnouncementMedia(pending.id, person),
  ).toMatchObject({ contentType: 'image/png' })
  await container.markAnnouncementAsSeen(pending.id, person)
  await container.markAnnouncementAsSeen(pending.id, person)
  expect(await container.listPendingAnnouncements(person)).toEqual([])

  await container.updateAnnouncement(
    pending.id,
    { ...announcement, showAgain: true, removeMedia: true },
    null,
    admin,
  )
  expect(await container.listPendingAnnouncements(person)).toHaveLength(1)
  await expect(
    container.getAnnouncementMedia(pending.id, person),
  ).rejects.toMatchObject({ status: 404 })
  await container.deleteAnnouncement(pending.id, admin)
  expect(await container.announcements.listAll()).toEqual([])
})

it('a foto enviada fica guardada, e um arquivo disfarçado é recusado', async () => {
  const admin = await createPerson('Rita', 'ADMIN')
  const photo = await container.uploadPhoto(image(), admin)
  expect(await container.listUploadedPhotos()).toContain(photo)
  const [id] = await container.photos.listIds()
  expect(await container.photos.findById(id)).toMatchObject({
    contentType: 'image/png',
  })
  const disguised = new File(['<script>alert(1)</script>'], 'foto.png', {
    type: 'image/png',
  })
  await expect(container.uploadPhoto(disguised, admin)).rejects.toMatchObject({
    status: 400,
  })
})

it('o webhook não alcança a rede interna e guarda a tentativa', async () => {
  const admin = await createPerson('Rita', 'ADMIN')
  const webhook = {
    name: 'Interno',
    url: 'http://169.254.169.254/latest',
    scope: 'TODOS',
    allEvents: false,
    actions: ['AVISO_EXCLUIDO'],
    isActive: true,
  }
  await container.createWebhook(webhook, admin)
  const created = (await container.webhooks.listAll()).find(
    ({ name }) => name === 'Interno',
  )
  const id = created?.id ?? ''
  expect(await container.testWebhook(id, admin)).toMatchObject({
    error: expect.stringContaining('bloqueado'),
  })
  const [delivery] = await container.listWebhookDeliveries(id)
  expect(delivery).toMatchObject({ status: 'FALHOU' })
  await container.resendWebhookDelivery(id, delivery.id)
  await container.updateWebhook(
    id,
    { ...webhook, name: 'Mudou', scope: 'EU' },
    admin,
  )
  expect(await container.webhooks.findById(id)).toMatchObject({
    name: 'Mudou',
    personId: admin.id,
  })
  await container.deleteWebhook(id, admin)
  expect(await container.webhooks.findById(id)).toBeNull()
})

it('muda o acesso de uma pessoa e recusa formulário que não existe', async () => {
  const [admin, person] = await Promise.all([
    createPerson('Rita', 'ADMIN'),
    createPerson(),
  ])
  await container.setUserAccess(
    person.id,
    { role: 'EDITOR', formIds: ['equipamento'] },
    admin,
  )
  const saved = (await container.users.listAll()).find(
    ({ id }) => id === person.id,
  )
  expect(saved).toMatchObject({ role: 'EDITOR', formIds: ['equipamento'] })
  await expect(
    container.setUserAccess(
      person.id,
      { role: 'EDITOR', formIds: ['nao-existe'] },
      admin,
    ),
  ).rejects.toMatchObject({ status: 400 })
})
