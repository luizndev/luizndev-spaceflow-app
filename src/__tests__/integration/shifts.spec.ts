import { container } from '@/server/container'
import { formDefinitionSchema } from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import { seedForms } from '../support/forms'
import { defaultShifts } from '../support/shifts'
import { createPerson } from './support/people'

it('nasce com os três turnos e com a pergunta de turno em todos os formulários', async () => {
  expect(await container.shifts.listActive()).toEqual(defaultShifts())
  for (const seed of seedForms()) {
    const form = await container.forms.findById(seed.id)
    const definicao = formDefinitionSchema.parse(form?.definicao)
    expect(getFields(definicao)).toEqual(getFields(seed.definicao))
    expect(definicao.bloqueio).toBe(seed.definicao.bloqueio)
  }
})

it('um turno novo aparece nos formulários na hora e some ao ser excluído', async () => {
  const admin = await createPerson('Rita', 'ADMIN')
  const listOptions = async () =>
    getFields((await container.findOpenForm('equipamento'))!.definicao)
      .find(({ id }) => id === 'turno')
      ?.opcoes?.[0].itens.map(({ rotulo }) => rotulo)
  const before = await listOptions()
  expect(before).toHaveLength(3)
  await container.createShift(
    {
      name: 'Tarde da noite',
      startsAt: '22:00',
      endsAt: '23:00',
      isActive: true,
    },
    admin,
  )
  expect(await listOptions()).toEqual([
    ...before!,
    'Tarde da noite (22:00 às 23:00)',
  ])
  const created = (await container.shifts.listAll()).at(-1)!
  await container.deleteShift(created.id, admin)
  expect(await listOptions()).toEqual(before)
})
