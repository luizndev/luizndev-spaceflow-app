import { expect, type Page } from '@playwright/test'

export { ADMIN_EMAIL } from '../../support/e2e-server'

export async function enterMicrosoftAccount(page: Page, account: string) {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Entrar com a Microsoft' }).click()
  await page.getByLabel('Conta').fill(account)
  await page.getByRole('button', { name: 'Avançar' }).click()
}

export async function login(
  page: Page,
  name = 'Ana',
  email = `${name.toLowerCase()}.${crypto.randomUUID().slice(0, 8)}@empresa.com.br`,
) {
  await enterMicrosoftAccount(page, email)
  await expect(
    page.getByRole('heading', { name: `Olá, ${name}`, includeHidden: true }),
  ).toBeVisible()
  return { email }
}

export async function chooseOption(page: Page, label: string, option: string) {
  await page.getByLabel(label, { exact: true }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

export async function chooseMany(page: Page, label: string, options: string[]) {
  await page.getByLabel(label, { exact: true }).click()
  for (const option of options)
    await page.getByRole('checkbox', { name: option, exact: true }).click()
  await page.keyboard.press('Escape')
}

export async function sendReservation(page: Page) {
  await page.getByRole('button', { name: 'Próximo', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Resumo do pedido' })
  await dialog.getByRole('checkbox').click()
  await dialog.getByRole('button', { name: 'Enviar solicitação' }).click()
}

export async function reserveEquipment(page: Page, room: string) {
  await page.goto('/solicitacoes/nova/equipamento')
  await pickSchedule(page)
  await page.getByLabel('Ambiente').fill(room)
  await chooseOption(page, 'Item', 'Notebook')
  await sendReservation(page)
  return expectSuccess(page, 'EQP')
}

export async function pickAvailableDate(page: Page, position = 0) {
  await page.getByLabel('Data da reserva').click()
  await page.getByRole('button', { name: /próximo mês|next month/i }).click()
  await page
    .locator('[data-slot="calendar"] td button:enabled')
    .nth(position)
    .click()
  await expect(page.getByLabel('Data da reserva')).toHaveText(
    /\d{2}\/\d{2}\/\d{4}/,
  )
}

export const MORNING = 'Matutino (07:00 às 12:00)'
export const NIGHT = 'Noturno (19:00 às 22:00)'

export async function pickSchedule(page: Page, position = 0, shift = MORNING) {
  await pickAvailableDate(page, position)
  await chooseOption(page, 'Turno', shift)
}

export async function expectSuccess(page: Page, prefix: string) {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  const dialog = page.getByRole('dialog', { name: 'Recebemos seu pedido!' })
  await dialog.getByRole('button', { name: 'Copiar o código' }).click()
  await expect(dialog.getByText('Copiado')).toBeAttached()
  const token = await page.evaluate(() => navigator.clipboard.readText())
  expect(token).toMatch(new RegExp(`^${prefix}-\\d+$`))
  return token
}

export const openFilters = (page: Page) =>
  page.getByRole('button', { name: /^Filtros/, expanded: false }).click()
