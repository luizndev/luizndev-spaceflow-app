import { expect, test } from '@playwright/test'
import { enterMicrosoftAccount, login } from './support/actions'

for (const path of [
  '/',
  '/dashboard',
  '/solicitacoes',
  '/solicitacoes/nova/laboratorio',
  '/minhas-solicitacoes',
  '/sucess',
]) {
  test(`sem login, ${path} leva para a tela de acesso`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveURL(/\/login$/)
  })
}

test('a API exige sessão e recusa cookie forjado', async ({ request }) => {
  const headers = {
    Cookie: 'portal_session=eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIn0.',
  }
  expect(
    (await request.post('/api/reservas/laboratorio', { data: {} })).status(),
  ).toBe(401)
  expect(
    (
      await request.post('/api/reservas/laboratorio', { data: {}, headers })
    ).status(),
  ).toBe(401)
  expect((await request.get('/api/perfil/foto')).status()).toBe(401)
  expect(
    (
      await request.get('/api/reservas/laboratorio/ocupados?data=2027-03-10')
    ).status(),
  ).toBe(401)
})

test('entra com a Microsoft, mostra nome, cargo e foto, e sai', async ({
  page,
}) => {
  const { email } = await login(page)
  await page.getByRole('button', { name: 'Menu do perfil' }).click()
  const menu = page.getByRole('menu')
  await expect(menu.getByText('Docente')).toBeVisible()
  await expect(menu.getByText('Ana Souza')).toBeVisible()
  const photo = menu.locator('img[src^="/api/perfil/foto"]')
  await expect(photo).toBeVisible()
  expect(
    await photo.evaluate((image: HTMLImageElement) =>
      image.decode().then(() => image.naturalWidth),
    ),
  ).toBe(1)

  await page.getByRole('menuitem', { name: 'Sair' }).click()
  await page.waitForURL('**/login')
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login$/)

  await enterMicrosoftAccount(page, email)
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible()
})

test('o crédito com link para o site aparece só na tela de login', async ({
  page,
}) => {
  await page.goto('/login')
  await expect(page.getByRole('link', { name: 'LuiznDev' })).toHaveAttribute(
    'href',
    'https://luizndev.com.br',
  )
  await login(page)
  await expect(page.getByRole('link', { name: 'LuiznDev' })).toHaveCount(0)
})

test('troca o tema com a bolha crescendo e lembra a escolha', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await login(page)
  const html = page.locator('html')
  await expect(html).toHaveClass(/light/)
  await page.getByRole('button', { name: 'Trocar tema' }).click()
  await expect(html).toHaveClass(/dark/)
  const clipPath = await page.evaluate(() =>
    document
      .getAnimations()
      .map(
        ({ effect }) => (effect as KeyframeEffect).getKeyframes()[0].clipPath,
      )
      .find(Boolean),
  )
  expect(clipPath).toMatch(/^circle\(0/)
  await page.reload()
  await expect(html).toHaveClass(/dark/)
})

test('recusa conta que não é institucional', async ({ page }) => {
  await enterMicrosoftAccount(page, 'ana@outraempresa.com')
  await expect(
    page.getByText(/Use a conta da sua organização \(@kroton/),
  ).toBeVisible()
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login$/)
})

test('recusa um retorno que não começou neste navegador', async ({ page }) => {
  await page.goto('/api/auth/microsoft/callback?code=roubado&state=forjado')
  await expect(
    page.getByText('O login expirou. Tente novamente.'),
  ).toBeVisible()
})
