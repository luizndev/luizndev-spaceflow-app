import { getPageNumbers, paginate, sortItems } from '@/domain/tables/paging'

const items = Array.from({ length: 23 }, (_, index) => index + 1)

it.each([
  [1, [1, 10], 1],
  [3, [21, 23], 3],
  [99, [21, 23], 3],
  [-5, [1, 10], 1],
])('página %i', (page, [first, last], current) => {
  const result = paginate(items, page)
  expect(result).toMatchObject({
    page: current,
    pageCount: 3,
    first,
    last,
    total: 23,
  })
  expect([result.items[0], result.items.at(-1)]).toEqual([first, last])
})

it('lista vazia tem uma página sem itens', () => {
  expect(paginate([], 1)).toMatchObject({
    items: [],
    pageCount: 1,
    first: 0,
    last: 0,
  })
})

it('mostra as pontas e as vizinhas', () => {
  expect(getPageNumbers(1, 1)).toEqual([1])
  expect(getPageNumbers(5, 9)).toEqual([1, null, 4, 5, 6, null, 9])
  expect(getPageNumbers(2, 4)).toEqual([1, 2, 3, 4])
})

it('ordena nos dois sentidos e ignora coluna inventada no endereço', () => {
  const rows = [{ n: 'Sala 10' }, { n: 'Sala 2' }]
  const getters = { n: ({ n }: { n: string }) => n }
  expect(sortItems(rows, 'n', getters)[0].n).toBe('Sala 2')
  expect(sortItems(rows, '-n', getters)[0].n).toBe('Sala 10')
  expect(sortItems(rows, 'inventada', getters)).toBe(rows)
})
