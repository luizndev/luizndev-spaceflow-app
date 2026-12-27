import type { ActionResult } from '@/types/action.types'
import { seedEquipmentReservations } from './support/database'
import { expect, type Page, test } from '@playwright/test'
import {
  chooseMany,
  chooseOption,
  expectSuccess,
  login,
  openFilters,
  NIGHT,
  pickSchedule,
  reserveEquipment,
  sendReservation,
} from './support/actions'

type HeldResponse = ActionResult<{ token: string }>

declare global {
  interface Window {
    sendHeld: (key?: string) => Promise<HeldResponse>
  }
}

async function fillInformatica(
  page: Page,
  { lab, position }: { lab?: string; position: number },
) {
  await page.goto('/solicitacoes/nova/laboratorio')
  await pickSchedule(page, position)
  await page.getByLabel('Modalidade').fill('Presencial')
  await page.getByLabel('Participantes').fill('30')
  if (lab) await page.getByText(lab, { exact: true }).click()
  await chooseMany(page, 'Software', ['Office', 'XAMPP'])
  await chooseOption(page, 'Item', 'Nenhum')
}

test('reserva informática, aparece nas telas e bloqueia o laboratório para outra pessoa', async ({
  page,
  browser,
}) => {
  const booking = { lab: 'Laboratório de Informática 1', position: 0 }
  await login(page)
  await page.getByRole('link', { name: 'Solicitações', exact: true }).click()
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Nova solicitação' })
    .first()
    .click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Salas com computadores',
    'Espaços especializados',
    'Itens',
  ])
  await page.getByRole('link', { name: /^Salas com computadores/ }).click()
  await expect(page).toHaveURL(/\/solicitacoes\/nova\/laboratorio$/)
  await expect(
    page
      .getByRole('navigation', { name: 'Caminho da página' })
      .getByRole('listitem'),
  ).toHaveText([
    'Início',
    'Solicitações',
    'Nova solicitação',
    'Salas com computadores',
  ])
  await fillInformatica(page, booking)
  await sendReservation(page)
  const token = await expectSuccess(page, 'IT')

  await page.goto('/minhas-solicitacoes')
  await expect(page).toHaveURL(/\/solicitacoes$/)
  await expect(page.getByLabel('Pesquisa')).toHaveCount(0)
  await openFilters(page)
  await page.getByLabel('Pesquisa').fill('nao existe')
  await expect(
    page.getByText('Nada encontrado com esses filtros'),
  ).toBeVisible()
  await page.getByLabel('Pesquisa').fill('informatica aguardando')
  await chooseOption(page, 'Espaço ou local', booking.lab)
  await expect(page.getByText('2 ativos')).toBeVisible()
  await expect(page).toHaveURL(/\?search=informatica(\+|%20)aguardando&room=/)
  await page.reload()
  await expect(page.getByText('2 ativos')).toBeVisible()
  await openFilters(page)
  await expect(page.getByLabel('Pesquisa')).toHaveValue(
    'informatica aguardando',
  )
  const row = page.getByRole('row').filter({ hasText: token })
  await expect(row).toContainText('30 participantes')
  await expect(row).toContainText('Aguardando Confirmação')
  await page.goto('/')
  await expect(
    page.getByRole('listitem').filter({ hasText: token }),
  ).toContainText('Aguardando Confirmação')

  const other = await (await browser.newContext({ locale: 'pt-BR' })).newPage()
  await login(other, 'Bia')
  await other.goto('/minhas-solicitacoes')
  await expect(other.getByText('Nenhuma solicitação encontrada.')).toBeVisible()
  await fillInformatica(other, { position: booking.position })
  await expect(other.getByText('Já reservado')).toBeVisible()
  await expect(
    other.getByRole('radio', { name: new RegExp(booking.lab) }),
  ).toBeDisabled()
  await other.getByRole('button', { name: 'Lista' }).click()
  await other.getByLabel('Espaço', { exact: true }).click()
  await expect(
    other.getByRole('option', { name: new RegExp(booking.lab) }),
  ).toBeDisabled()
  await other.keyboard.press('Escape')
  await chooseOption(other, 'Turno', NIGHT)
  await other.getByLabel('Espaço', { exact: true }).click()
  await expect(
    other.getByRole('option', { name: new RegExp(booking.lab) }),
  ).toBeEnabled()
})

test('navega pelo teclado e pelo Ctrl+clique sem expor endereços no canto da tela', async ({
  page,
  context,
}) => {
  await login(page)
  await page
    .getByRole('link', { name: 'Solicitações', exact: true })
    .press('Enter')
  await expect(page).toHaveURL(/\/solicitacoes$/)
  await page.goto('/solicitacoes/nova')
  await expect(page.getByRole('link', { name: /^Itens/ })).toBeVisible()
  await expect(page.locator('a[href]')).toHaveCount(0)

  const newTab = context.waitForEvent('page')
  await page
    .getByRole('link', { name: /^Itens/ })
    .click({ modifiers: ['Control'] })
  await expect(await newTab).toHaveURL(/\/nova\/equipamento$/)
  await expect(page).toHaveURL(/\/solicitacoes\/nova$/)

  await page.getByRole('button', { name: 'Menu do perfil' }).click()
  await page
    .getByRole('menuitem', { name: 'Minhas solicitações' })
    .press('Enter')
  await expect(page).toHaveURL(/\/solicitacoes$/)
})

async function holdRequest(page: Page) {
  await page.evaluate(() => {
    const send = window.fetch
    window.fetch = (path, options) => {
      const sent = options?.body
      if (typeof sent !== 'string' || !sent.includes('"terms":true'))
        return send(path, options)
      window.sendHeld = async (key) => {
        const body = key ? sent.replace(/"[0-9a-f]{32}"/, `"${key}"`) : sent
        const response = await send(path, { ...options, body })
        const result = (await response.text())
          .split('\n')
          .find((line) => line.includes('"success":'))
        return JSON.parse(result?.replace(/^\w+:/, '') ?? 'null')
      }
      return Promise.reject(new Error('guardado'))
    }
  })
  await sendReservation(page)
  await page.waitForFunction(() => window.sendHeld)
}

test('duas pessoas ao mesmo tempo: a primeira fica com o laboratório e a outra é avisada', async ({
  page,
  browser,
}) => {
  const other = await (await browser.newContext({ locale: 'pt-BR' })).newPage()
  const pages = [page, other]
  await Promise.all(
    pages.map(async (person, index) => {
      await login(person, ['Ana', 'Bia'][index])
      await fillInformatica(person, {
        lab: 'Laboratório de Informática 2',
        position: 3,
      })
      await holdRequest(person)
    }),
  )
  const results = await Promise.all(
    pages.map((person) => person.evaluate(() => window.sendHeld())),
  )
  expect(results.filter(({ success }) => success)).toHaveLength(1)
  expect(results.find(({ success }) => !success)).toMatchObject({
    message: expect.stringContaining('não está mais disponível'),
  })

  const winner = results.findIndex(({ success }) => success)
  await pages[1 - winner].goto('/solicitacoes')
  await expect(
    pages[1 - winner].getByText('Nenhuma solicitação encontrada.'),
  ).toBeVisible()
})

test('o mesmo envio repetido vira um pedido só', async ({ page }) => {
  await login(page)
  await fillInformatica(page, {
    lab: 'Laboratório de Informática 1',
    position: 3,
  })
  await holdRequest(page)
  const results = await page.evaluate(() =>
    Promise.all(Array.from({ length: 6 }, () => window.sendHeld())),
  )
  expect(results.every(({ success }) => success)).toBe(true)
  expect(new Set(results.map((result) => JSON.stringify(result))).size).toBe(1)
  expect(
    await page.evaluate(() => window.sendHeld('outro-envio-qualquer')),
  ).toMatchObject({ success: false })
})

test('reserva multidisciplinar com roteiro que só o dono baixa', async ({
  page,
  browser,
}) => {
  await login(page)
  await page.goto('/solicitacoes/nova/multidisciplinar')
  await pickSchedule(page, 0, NIGHT)
  for (const [label, value] of Object.entries({
    Modalidade: 'Presencial',
    Participantes: '18',
    Curso: 'Enfermagem',
    Semestre: '3',
    Disciplina: 'Anatomia',
    Tema: 'Ossos',
  })) {
    await page.getByLabel(label, { exact: true }).fill(value)
  }
  await page.getByRole('button', { name: 'Lista' }).click()
  await chooseOption(page, 'Espaço', 'Anatomia I')
  const pdf = Buffer.from('%PDF-1.7 roteiro da aula')
  await page.getByLabel('Roteiro da atividade').setInputFiles({
    name: 'roteiro.pdf',
    mimeType: 'application/pdf',
    buffer: pdf,
  })
  await expect(page.getByText('PDF · 1 KB')).toBeVisible()
  await sendReservation(page)
  const token = await expectSuccess(page, 'LAB')

  const download = (target: Page) =>
    target.evaluate(async (url: string) => {
      const response = await fetch(url)
      return { status: response.status, body: await response.text() }
    }, `/api/roteiros/${token}`)
  expect(await download(page)).toEqual({ status: 200, body: pdf.toString() })

  const other = await (await browser.newContext({ locale: 'pt-BR' })).newPage()
  await login(other, 'Bia')
  expect((await download(other)).status).toBe(404)
})

test('reserva equipamento e acompanha a solicitação', async ({ page }) => {
  await login(page)
  const token = await reserveEquipment(page, 'Sala 12')

  await page.getByRole('link', { name: 'Ver solicitações' }).click()
  await expect(page).toHaveURL(/\/solicitacoes$/)
  await expect(page.getByRole('row').filter({ hasText: token })).toContainText(
    'Sala 12',
  )
})

test('a linha desce quando a etapa fica completa e volta quando algo é apagado', async ({
  page,
}) => {
  await login(page)
  await page.goto('/solicitacoes/nova/equipamento')
  const isFilled = (step: number) =>
    page
      .locator('[data-slot="timeline-line"]')
      .nth(step - 1)
      .evaluate((line) => line.getBoundingClientRect().height > 1)
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  )
  expect(await isFilled(1)).toBe(false)
  await chooseOption(page, 'Item', 'Notebook')
  expect(await isFilled(2)).toBe(false)
  await page.getByLabel('Ambiente').fill('Sala 12')
  await pickSchedule(page)
  await expect(
    page.getByRole('heading', { name: 'Sobre o uso (preenchido)' }),
  ).toBeVisible()
  await expect.poll(() => isFilled(1)).toBe(true)
  await expect.poll(() => isFilled(2)).toBe(true)
  await page.getByLabel('Ambiente').fill('')
  await expect.poll(() => isFilled(1)).toBe(false)
  await expect.poll(() => isFilled(2)).toBe(false)
})

test('o início mostra o mural de avisos e o menu abre e fecha pela divisão', async ({
  page,
}) => {
  await login(page)
  await expect(
    page.getByRole('heading', { name: 'Mural de avisos' }),
  ).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(5)

  const sidebar = page.locator('[data-slot="sidebar"]')
  await page.getByRole('button', { name: 'Fechar o menu lateral' }).click()
  await expect(sidebar).toHaveAttribute('data-state', 'collapsed')
  await page.getByRole('button', { name: 'Abrir o menu lateral' }).click()
  await expect(sidebar).toHaveAttribute('data-state', 'expanded')
})

test('a tabela ordena, pagina e mostra as respostas do pedido', async ({
  page,
}) => {
  const { email } = await login(page)
  await seedEquipmentReservations({
    email,
    date: `${new Date().getFullYear() + 1}-06-15`,
    rooms: Array.from({ length: 12 }, (_, index) =>
      index === 2 ? 'Sala 3 Norte' : `Sala ${index + 1}`,
    ),
  })

  await page.goto('/solicitacoes')
  const rooms = page.locator('tbody tr td:nth-child(2) span:first-child')
  await expect(rooms).toHaveCount(10)
  await expect(page.getByText('1 a 10 de 12')).toBeVisible()
  await page.getByRole('button', { name: 'Ambiente' }).click()
  await expect(rooms.first()).toHaveText('Sala 1')
  await page.getByRole('button', { name: 'Próxima página' }).click()
  await expect(rooms).toHaveText(['Sala 11', 'Sala 12'])
  await expect(page).toHaveURL(/page=2/)
  await openFilters(page)
  await page.getByLabel('Pesquisa').fill('norte')
  await expect(rooms).toHaveText(['Sala 3 Norte'])

  await page.getByRole('button', { name: /^Ver o pedido EQP-/ }).click()
  const details = page.getByRole('dialog', { name: 'Sala 3 Norte' })
  await expect(details).toContainText('Dois cabos')
  await expect(details.getByRole('button', { name: 'Confirmar' })).toHaveCount(
    0,
  )
})

test('o calendário mantém todos os dias do mesmo tamanho', async ({ page }) => {
  await login(page)
  await page.goto('/solicitacoes/nova/equipamento')
  await page.getByLabel('Data da reserva').click()
  const calendar = page.locator('[data-slot="calendar"]')
  const getHeight = () =>
    calendar.evaluate((element: HTMLElement) => element.offsetHeight)
  const height = await getHeight()
  for (let month = 0; month < 11; month += 1) {
    const sizes = await calendar
      .locator('td button')
      .evaluateAll((days: HTMLElement[]) => [
        ...new Set(days.map((day) => `${day.offsetWidth}x${day.offsetHeight}`)),
      ])
    expect(sizes).toEqual(['32x32'])
    expect(await getHeight()).toBe(height)
    await page.getByRole('button', { name: /próximo mês|next month/i }).click()
  }
})

test('a barra de rolagem aparece ao rolar e some depois', async ({ page }) => {
  await login(page)
  await page.setViewportSize({ width: 1280, height: 500 })
  const getThumbColor = () =>
    page.evaluate(
      () =>
        getComputedStyle(document.documentElement, '::-webkit-scrollbar-thumb')
          .backgroundColor,
    )
  const hidden = await getThumbColor()
  await page.mouse.wheel(0, 200)
  await expect.poll(getThumbColor).not.toBe(hidden)
  await expect.poll(getThumbColor).toBe(hidden)
})

test('a busca filtra os tipos de reserva e fica no endereço', async ({
  page,
}) => {
  await login(page)
  await page.getByRole('link', { name: 'Nova solicitação' }).first().click()
  await page.waitForURL(/nova$/)
  const cards = page.getByRole('main').getByRole('heading', { level: 2 })
  await expect(cards).toHaveCount(3)

  await page.keyboard.press('Control+k')
  await page.keyboard.type('projetor')
  await expect(cards).toHaveText(['Itens'])
  await expect(page).toHaveURL(/search=projetor/)

  await page.reload()
  await expect(cards).toHaveText(['Itens'])
})

test('endereço que não existe mostra a página 404 e leva de volta ao início', async ({
  page,
}) => {
  await login(page)
  const response = await page.goto('/sala-que-nao-existe')
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole('heading', { name: 'Esse espaço não existe' }),
  ).toBeVisible()
  await page.goto('/solicitacoes/nova/formulario-que-nao-existe')
  await expect(
    page.getByRole('heading', { name: 'Esse espaço não existe' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Solicitações', exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Ir para o início' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/dashboard')
  await expect(page).toHaveURL('/')
})
