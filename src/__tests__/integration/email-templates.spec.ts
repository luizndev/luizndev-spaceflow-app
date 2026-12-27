import { EMAIL_TRIGGERS } from '@/constants/email-triggers.constants'
import { createStarterTemplate } from '@/modules/emails/starter-templates'
import { emailTemplateSchema } from '@/schemas/email-template.schema'
import { container } from '@/server/container'
import { keysOf } from '@/utils/object'
import { equipamentoInput } from '../support/reservation-inputs'
import { createPerson } from './support/people'

const templates = container.emailTemplates
const date = `${new Date().getUTCFullYear() + 1}-06-16`

it('o banco já nasce com um template ligado para cada gatilho', async () => {
  const saved = await templates.listAll()
  for (const trigger of keysOf(EMAIL_TRIGGERS)) {
    const template = saved.find(
      (item) => item.trigger === trigger && item.formIds.length === 0,
    )
    expect(template).toMatchObject(createStarterTemplate(trigger))
    expect(emailTemplateSchema.safeParse(template).error).toBeUndefined()
  }
})

it('cria, muda, conta os envios, guarda a falha e exclui', async () => {
  const starter = createStarterTemplate('user.login')
  const { id } = await templates.create({ ...starter, isActive: false })
  const isListed = async () =>
    (await templates.listActive('user.login')).some((item) => item.id === id)
  expect(await isListed()).toBe(false)
  await templates.update(id, { isActive: true })
  expect(await isListed()).toBe(true)

  await templates.markFailed(id, 'fora do ar')
  expect(await templates.findById(id)).toMatchObject({
    lastError: 'fora do ar',
    sentCount: 0,
    design: starter.design,
  })
  await Promise.all([templates.markSent(id), templates.markSent(id)])
  expect(await templates.findById(id)).toMatchObject({
    lastError: '',
    sentCount: 2,
    lastSentAt: expect.any(Date),
  })
  await templates.delete(id)
  await expect(templates.findById(id)).resolves.toBeNull()
  await expect(templates.markSent(id)).resolves.not.toThrow()
})

it('o template do formulário vai no lugar do geral quando chega um pedido', async () => {
  const id = 'padrao-reservation-forum'
  const log = vi.spyOn(console, 'info').mockImplementation(() => {})
  const before = (await templates.findById(id))!.sentCount
  const person = await createPerson()
  const { token } = await container.createReservation(
    'equipamento',
    equipamentoInput({ date }),
    person,
  )
  await vi.waitFor(
    async () => {
      expect(log).toHaveBeenCalledWith(
        expect.stringContaining(
          `${person.email} | Confirmação de Reserva - ${token}`,
        ),
      )
      expect((await templates.findById(id))!.sentCount).toBeGreaterThan(before)
    },
    { timeout: 10_000 },
  )
})
