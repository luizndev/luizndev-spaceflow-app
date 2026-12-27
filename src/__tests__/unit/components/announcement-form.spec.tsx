import type { Announcement } from '@/types/notice.types'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AnnouncementForm } from '@/app/(Authenticated)/administracao/comunicados/_components/announcement-form'
import { NavigationProvider } from '@/hooks/use-navigation'
import { saveAnnouncement } from '@/services/admin.service'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
}))
vi.mock('@/services/admin.service', () => ({
  saveAnnouncement: vi.fn(async () => {}),
}))

const current: Announcement = {
  id: 'a',
  title: 'Semana da Saúde',
  description: 'x',
  audience: 'TODOS',
  startsOn: '',
  endsOn: '',
  isActive: true,
  media: null,
}
const setup = (others: Announcement[] = []) =>
  render(
    <AnnouncementForm announcement={null} others={others} onClose={() => {}} />,
    { wrapper: NavigationProvider },
  )

async function fillAndSave() {
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Título' }),
    'Novidade',
  )
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Texto' }),
    'Texto novo',
  )
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
}

beforeEach(() => {
  vi.mocked(saveAnnouncement).mockClear()
  URL.createObjectURL = () => 'blob:previa'
  URL.revokeObjectURL = () => {}
})

it('mostra a prévia do vídeo solto na área e envia o arquivo', async () => {
  setup()
  const video = new File(['x'], 'a.mp4', { type: 'video/mp4' })
  fireEvent.drop(screen.getByLabelText(/Arraste o arquivo/).closest('label')!, {
    dataTransfer: { files: [video] },
  })
  const preview = screen.getByRole('region', { name: 'Prévia' })
  expect(preview.querySelector('video')).toHaveAttribute('src', 'blob:previa')
  expect(preview.querySelector('video')).toHaveAttribute('loop')
  await fillAndSave()
  expect(saveAnnouncement).toHaveBeenCalledWith(
    undefined,
    expect.objectContaining({ title: 'Novidade', onConflict: '' }),
    video,
  )
})

it('arquivo de outro tipo não entra na prévia', () => {
  setup()
  const text = new File(['x'], 'a.txt', { type: 'text/plain' })
  fireEvent.drop(screen.getByLabelText(/Arraste o arquivo/).closest('label')!, {
    dataTransfer: { files: [text] },
  })
  expect(screen.getByLabelText(/Arraste o arquivo/)).toBeInTheDocument()
})

it('avisa do comunicado no mesmo período e só salva depois da escolha', async () => {
  setup([current])
  expect(
    screen.getByText('Já existe um comunicado nesse período'),
  ).toBeInTheDocument()
  await fillAndSave()
  expect(saveAnnouncement).not.toHaveBeenCalled()
  expect(
    screen.getByText('Escolha o que fazer com o comunicado do mesmo período'),
  ).toBeInTheDocument()
  await userEvent.click(screen.getByRole('radio', { name: /^Substituir/ }))
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  expect(vi.mocked(saveAnnouncement).mock.lastCall?.[1]).toMatchObject({
    onConflict: 'SUBSTITUIR',
  })
})
