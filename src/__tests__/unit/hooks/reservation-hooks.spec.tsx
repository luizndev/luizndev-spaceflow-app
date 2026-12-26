import { act, renderHook, waitFor } from '@testing-library/react'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { MAX_EXPORTED } from '@/modules/reservations/reservation-export'
import { useDeliveries } from '@/hooks/use-deliveries'
import { useReservationFilters } from '@/hooks/use-reservation-filters'
import { useReservationPdf } from '@/hooks/use-reservation-pdf'
import { useSelection } from '@/hooks/use-selection'
import { useTable } from '@/hooks/use-table'
import { useUploadedPhotos } from '@/hooks/use-uploaded-photos'
import * as adminService from '@/services/admin.service'
import { fetchReservationsPdf as fetchPdf } from '@/services/reservation.service'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))
vi.mock('@/services/admin.service', () => ({
  fetchDeliveries: vi.fn(),
  resendDelivery: vi.fn(),
  fetchUploadedPhotos: vi.fn(),
  uploadPhoto: vi.fn(),
}))
vi.mock('@/services/reservation.service', () => ({
  fetchReservationsPdf: vi.fn(),
}))

const fetchReservationsPdf = vi.mocked(fetchPdf)
const { fetchDeliveries, resendDelivery, fetchUploadedPhotos, uploadPhoto } =
  vi.mocked(adminService)
const wrapper = ({ children }: { children: ReactNode }) => (
  <NuqsTestingAdapter hasMemory>{children}</NuqsTestingAdapter>
)
beforeEach(() => vi.clearAllMocks())

it('a tabela ordena para um lado, para o outro e volta ao normal', async () => {
  const items = ['b', 'c', 'a'].map((name) => ({ name }))
  const { result } = renderHook(
    () => useTable(items, { name: ({ name }) => name }),
    { wrapper },
  )
  const names = () => result.current.rows.map(({ name }) => name).join('')
  const sort = () =>
    act(async () => void result.current.getSortProps('name').onSort())
  expect(names()).toBe('bca')
  await sort()
  expect(names()).toBe('abc')
  await sort()
  expect(names()).toBe('cba')
  await sort()
  expect(names()).toBe('bca')
})

it('os filtros ficam no endereço, voltam para a primeira página e somem ao limpar', async () => {
  const { result } = renderHook(() => useReservationFilters(), { wrapper })
  await act(async () => void result.current.setFilter('ambiente', 'Sala 2'))
  expect(result.current.filters).toMatchObject({
    ambiente: 'Sala 2',
    pagina: null,
  })
  expect(result.current.activeCount).toBe(1)
  await act(async () => void result.current.clearFilters())
  expect(result.current.activeCount).toBe(0)
})

it('baixa e imprime os pedidos escolhidos, com limite por vez', async () => {
  fetchReservationsPdf.mockResolvedValue(new Blob(['%PDF']))
  vi.stubGlobal(
    'URL',
    Object.assign(URL, {
      createObjectURL: () => 'blob:x',
      revokeObjectURL: vi.fn(),
    }),
  )
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(() => {})
  const { result, rerender } = renderHook(
    ({ tokens }) => useReservationPdf(tokens),
    {
      initialProps: { tokens: ['IT-1', 'IT-2'] },
    },
  )
  await act(() => result.current.download())
  expect(fetchReservationsPdf).toHaveBeenCalledWith(['IT-1', 'IT-2'])
  expect(click).toHaveBeenCalledTimes(1)

  await act(() => result.current.print())
  expect(document.querySelector('iframe#impressao')).toHaveAttribute(
    'src',
    'blob:x',
  )

  fetchReservationsPdf.mockRejectedValueOnce(new Error('Sem conexão'))
  await act(() => result.current.download())
  expect(toast.error).toHaveBeenCalledWith('Sem conexão')

  rerender({
    tokens: Array.from(
      { length: MAX_EXPORTED + 1 },
      (_, index) => `IT-${index}`,
    ),
  })
  await act(() => result.current.download())
  expect(fetchReservationsPdf).toHaveBeenCalledTimes(3)
  expect(result.current.pending).toBeNull()
})

it('a seleção marca, desmarca e esquece o que saiu da lista', () => {
  const { result, rerender } = renderHook(({ ids }) => useSelection(ids), {
    initialProps: { ids: ['a', 'b', 'c'] },
  })
  act(() => result.current.toggle(['a', 'b'], true))
  expect(result.current.selected).toEqual(['a', 'b'])
  act(() => result.current.toggle(['a'], false))
  expect(result.current.selected).toEqual(['b'])
  rerender({ ids: ['a', 'c'] })
  expect(result.current.selected).toEqual([])
})

it('reenviar um webhook avisa o resultado e atualiza o histórico', async () => {
  fetchDeliveries.mockResolvedValue([])
  const { result } = renderHook(() => useDeliveries('w1'))
  await waitFor(() => expect(result.current.deliveries).toEqual([]))

  resendDelivery.mockResolvedValueOnce({ error: '' } as never)
  await act(() => result.current.resend('d1'))
  expect(resendDelivery).toHaveBeenCalledWith('w1', 'd1')
  expect(toast.success).toHaveBeenCalledWith('Enviado de novo')

  resendDelivery.mockResolvedValueOnce({
    error: 'O endereço respondeu 500',
  } as never)
  await act(() => result.current.resend('d1'))
  expect(toast.error).toHaveBeenCalledWith('O endereço respondeu 500')

  resendDelivery.mockRejectedValueOnce(new Error('Sem conexão'))
  await act(() => result.current.resend('d1'))
  expect(toast.error).toHaveBeenCalledWith('Sem conexão')
  expect(fetchDeliveries).toHaveBeenCalledTimes(3)
})

it('envia a foto certa, e a recusada só avisa', async () => {
  fetchUploadedPhotos.mockResolvedValue(['enviada:a'])
  uploadPhoto.mockResolvedValue('enviada:b')
  const { result } = renderHook(() => useUploadedPhotos())
  await act(() => result.current.load())
  expect(result.current.photos).toEqual(['enviada:a'])
  const upload = (name: string, type: string) =>
    act(() => result.current.upload(new File(['x'], name, { type })))
  expect(await upload('a.png', 'image/png')).toBe('enviada:b')
  expect(await upload('a.txt', 'text/plain')).toBeNull()
  expect(uploadPhoto).toHaveBeenCalledTimes(1)
  uploadPhoto.mockRejectedValueOnce(new Error('Sem conexão'))
  expect(await upload('b.png', 'image/png')).toBeNull()
  expect(toast.error).toHaveBeenLastCalledWith('Sem conexão')
})
