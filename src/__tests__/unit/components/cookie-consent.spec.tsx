import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CookieBanner } from '@/components/privacy/cookie-banner'
import { CookieSettingsButton } from '@/components/privacy/cookie-settings-button'
import { GoogleAnalytics } from '@/components/privacy/google-analytics'
import {
  CONSENT_COOKIE,
  type ConsentChoice,
  serializeConsent,
} from '@/modules/privacy/cookie-consent'
import { CookieConsentProvider } from '@/hooks/use-cookie-consent'

vi.mock('next/navigation', () => ({
  usePathname: () => '/chat/codigo-secreto',
}))
vi.mock('next/script', () => ({
  default: ({ src }: { src: string }) => (
    <i data-testid="gtag" data-src={src} />
  ),
}))

const setup = ({
  choice = null,
  isNeeded = true,
}: { choice?: ConsentChoice | null; isNeeded?: boolean } = {}) =>
  render(
    <CookieConsentProvider initialChoice={choice} isNeeded={isNeeded}>
      <CookieBanner />
      <CookieSettingsButton />
      {isNeeded && <GoogleAnalytics measurementId="G-TESTE" />}
    </CookieConsentProvider>,
  )

beforeEach(() => {
  document.cookie = `${CONSENT_COOKIE}=; Max-Age=0`
  delete window.dataLayer
})

it('sem resposta, pergunta e não carrega nada do Google', () => {
  setup()
  expect(
    screen.getByRole('region', { name: 'Aviso de cookies' }),
  ).toBeInTheDocument()
  expect(screen.queryByTestId('gtag')).toBeNull()
  expect(window.dataLayer).toBeUndefined()
})

it('recusar é tão fácil quanto aceitar, fica guardado e não carrega a medição', async () => {
  setup()
  const [refuse, accept] = [/Recusar/, /Aceitar/].map((name) =>
    screen.getByRole('button', { name }),
  )
  expect(refuse.className).toBe(accept.className)
  await userEvent.click(refuse)
  expect(document.cookie).toContain(
    `${CONSENT_COOKIE}=${serializeConsent('recusado')}`,
  )
  expect(screen.queryByRole('region')).toBeNull()
  expect(screen.queryByTestId('gtag')).toBeNull()
})

it('aceitar carrega a medição, sem sinais de publicidade nem código no endereço', async () => {
  setup()
  await userEvent.click(screen.getByRole('button', { name: 'Aceitar' }))
  await waitFor(() => expect(screen.getByTestId('gtag')).toBeInTheDocument())
  const commands = (window.dataLayer ?? []).map((command) =>
    Array.from(command as ArrayLike<unknown>),
  )
  expect(commands).toContainEqual([
    'config',
    'G-TESTE',
    expect.objectContaining({
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    }),
  ])
  expect(JSON.stringify(commands)).toContain('"page_path":"/chat"')
  expect(JSON.stringify(commands)).not.toContain('codigo-secreto')
})

it('quem já respondeu não vê o aviso, mas pode mudar de ideia', async () => {
  setup({ choice: 'recusado' })
  expect(screen.queryByRole('region')).toBeNull()
  await userEvent.click(
    screen.getByRole('button', { name: 'Preferências de cookies' }),
  )
  expect(
    screen.getByRole('region', { name: 'Aviso de cookies' }),
  ).toBeInTheDocument()
})

it('sem Google Analytics configurado não há o que perguntar', () => {
  setup({ isNeeded: false })
  expect(screen.queryByRole('region')).toBeNull()
  expect(screen.queryByRole('button')).toBeNull()
})
