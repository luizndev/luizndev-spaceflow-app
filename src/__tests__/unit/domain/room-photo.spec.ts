import { getRoomPhoto } from '@/modules/reservations/room-photo'
import { seedForms } from '../../support/forms'

it('usa a foto do espaço e, sem ela, a do formulário', () => {
  const { definition } = seedForms().find(({ id }) => id === 'laboratorio')!
  expect(getRoomPhoto(definition, 'Laboratório de Informática 2')).toBe(
    'informatica-2',
  )
  expect(getRoomPhoto(definition, 'Sala que saiu da lista')).toBe(
    definition.image,
  )
})
