import { fitNames } from '@/utils/fit-names'

it.each([
  [[], [], 0],
  [['Informática', 'Itens'], ['Informática', 'Itens'], 0],
  [['Informática', 'Itens', 'Salas'], ['Informática', 'Itens'], 1],
  [
    ['Ambientes multidisciplinares', 'Equipamentos', 'Salas'],
    ['Ambientes multidisciplinares'],
    2,
  ],
])('%o mostra %o e esconde %i', (names, visible, hiddenCount) => {
  expect(fitNames(names)).toEqual({ visible, hiddenCount })
})
