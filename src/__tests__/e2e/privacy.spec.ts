import { readFile } from 'node:fs/promises'
import { expect, type Page, test } from '@playwright/test'
import {
  enterMicrosoftAccount,
  login,
  reserveEquipment,
} from './support/actions'

const GOOGLE =
  /google-analytics\.com|googletagmanager\.com|analytics\.google\.com/
const banner = (page: Page) =>
  page.getByRole('region', { name: 'Aviso de cookies' })

function watch(page: Page) {
  const google: string[] = []
  const violations: string[] = []
  page.on(
    'request',
    (request) => GOOGLE.test(request.url()) && google.push(request.url()),
  )
  page.on(
    'console',
    (message) =>
      /Content Security Policy/i.test(message.text()) &&
      violations.push(message.text()),
  )
  return { google, violations }
}

test.describe('antes de responder sobre cookies', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('nada vai para o Google, e recusar fica valendo', async ({ page }) => {
    const { google } = watch(page)
    await login(page)
    await expect(banner(page)).toBeVisible()
    await banner(page)
      .getByRole('button', { name: /Recusar/ })
      .click()
    await expect(banner(page)).toBeHidden()
    await page.goto('/solicitacoes')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(banner(page)).toBeHidden()
    expect(google).toEqual([])
  })

  test('aceitar carrega a medição, e voltar atrás para tudo', async ({
    page,
  }) => {
    const { google, violations } = watch(page)
    await page.route(GOOGLE, (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: 'document.cookie = "_ga=GA1.1.1.1; path=/";',
      }),
    )
    await page.goto('/login')
    await banner(page).getByRole('button', { name: 'Aceitar' }).click()
    await expect.poll(() => google.length).toBeGreaterThan(0)
    await expect
      .poll(() => page.evaluate(() => document.cookie))
      .toContain('_ga=')
    expect(violations).toEqual([])

    await page.getByRole('button', { name: 'Preferências de cookies' }).click()
    const reloaded = page.waitForEvent('load')
    await banner(page)
      .getByRole('button', { name: /Recusar/ })
      .click()
    await reloaded
    await expect
      .poll(() => page.evaluate(() => document.cookie))
      .not.toContain('_ga=')
    google.length = 0
    await page.reload()
    expect(google).toEqual([])
  })
})

test('a política de privacidade abre sem login e as respostas saem protegidas', async ({
  page,
  request,
}) => {
  const { violations } = watch(page)
  const response = await page.goto('/privacidade')
  await expect(
    page.getByRole('heading', { name: 'Política de privacidade' }),
  ).toBeVisible()
  await expect(page.getByText('Organização de teste')).toBeVisible()
  const headers = response?.headers() ?? {}
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-powered-by']).toBeUndefined()
  expect(violations).toEqual([])

  const outside = await request.post('/api/administracao/comunicados', {
    headers: { Origin: 'https://evil.test' },
  })
  expect(outside.status()).toBe(403)
  expect(outside.headers()['access-control-allow-origin']).toBeUndefined()
})

test('baixa os próprios dados e exclui a conta', async ({ page }) => {
  test.slow()
  const { violations } = watch(page)
  const { email } = await login(page)
  const token = await reserveEquipment(page, 'Sala da exclusão')
  await page.goto('/meus-dados')
  const downloading = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Baixar meus dados' }).click()
  const data = JSON.parse(
    await readFile(await (await downloading).path(), 'utf8'),
  )
  expect(data.account.email).toBe(email)
  expect(data.reservations[0].token).toBe(token)

  await page.getByRole('button', { name: 'Excluir minha conta' }).click()
  await page.getByRole('button', { name: 'Excluir a conta' }).click()
  await page.waitForURL('**/login')
  expect(violations).toEqual([])

  await enterMicrosoftAccount(page, email)
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible()
  await page.goto('/solicitacoes')
  await expect(page.getByText(token)).toHaveCount(0)
})
