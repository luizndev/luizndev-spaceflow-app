import { partial } from '../../support/partial'
import type { ReservationForm } from '@/schemas/form-definition.schema'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { expect, it, vi } from 'vitest'
import { FormGallery } from '@/app/(Authenticated)/solicitacoes/nova/_components/form-gallery'
import { FormSearch } from '@/app/(Authenticated)/solicitacoes/nova/_components/form-search'
import { NavigationProvider } from '@/hooks/use-navigation'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}))

const definition = { image: 'laboratorio' }
const forms = partial<ReservationForm[]>([
  {
    id: 'laboratorio',
    name: 'Laboratório',
    description: 'Aulas com computador',
    definition,
  },
  {
    id: 'equipamento',
    name: 'Equipamento',
    description: 'Projetor e caixa de som',
    definition,
  },
])

function renderGallery(searchParams = '') {
  render(
    <NuqsTestingAdapter searchParams={searchParams} hasMemory>
      <NavigationProvider>
        <FormSearch />
        <FormGallery forms={forms} />
      </NavigationProvider>
    </NuqsTestingAdapter>,
  )
  return userEvent.setup()
}

const getNames = () =>
  screen.queryAllByRole('heading').map((heading) => heading.textContent)

it('filtra pelo nome sem diferenciar acentos e pela descrição', async () => {
  const user = renderGallery()
  expect(getNames()).toEqual(['Laboratório', 'Equipamento'])

  await user.click(screen.getByRole('button', { name: 'Abrir busca' }))
  await user.keyboard('laboratorio')
  expect(getNames()).toEqual(['Laboratório'])

  await user.click(screen.getByRole('button', { name: 'Limpar busca' }))
  await user.keyboard('projetor')
  expect(getNames()).toEqual(['Equipamento'])
})

it('avisa quando nada corresponde e deixa limpar', async () => {
  const user = renderGallery('?search=piscina')
  expect(screen.getByText('Nada encontrado')).toBeInTheDocument()

  await user.click(
    screen.getAllByRole('button', { name: 'Limpar busca' }).at(-1)!,
  )
  expect(getNames()).toHaveLength(2)
})

it('abre com Ctrl+K e fecha com Esc', async () => {
  const user = renderGallery()
  await user.keyboard('{Control>}k{/Control}')
  expect(screen.getByRole('textbox')).toHaveFocus()

  await user.keyboard('equip{Escape}')
  expect(screen.getByRole('textbox')).not.toHaveFocus()
  expect(getNames()).toHaveLength(2)
})
