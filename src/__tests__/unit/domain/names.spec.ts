import { getFirstName, getInitials } from '@/utils/names'

it.each([
  ['Luis Eduardo Andrade', 'Luis'],
  ['LUIS EDUARDO', 'Luis'],
  ['  Ana ', 'Ana'],
])('primeiro nome de %s', (name, first) =>
  expect(getFirstName(name)).toBe(first),
)

it('usa as iniciais do primeiro e do último nome', () => {
  expect(getInitials('Ana Maria Souza')).toBe('AS')
  expect(getInitials('ana')).toBe('A')
})
