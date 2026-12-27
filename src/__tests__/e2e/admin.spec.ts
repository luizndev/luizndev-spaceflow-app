import { readFileSync } from 'node:fs'
import { createHmac } from 'node:crypto'
import { createServer, type IncomingHttpHeaders } from 'node:http'
import type { AddressInfo } from 'node:net'
import {
  type Browser,
  expect,
  type Page,
  type Response,
  test,
} from '@playwright/test'
import {
  ADMIN_EMAIL,
  chooseOption,
  expectSuccess,
  login,
  MORNING,
  NIGHT,
  openFilters,
  pickSchedule,
  reserveEquipment,
  sendReservation,
} from './support/actions'

test.describe.configure({ mode: 'serial' })

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)
const GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64',
)
const VIDEO = {
  name: 'video.webm',
  mimeType: 'video/webm',
  buffer: readFileSync('src/__tests__/e2e/support/video.webm'),
}
const openAs = async (browser: Browser, name: string, email?: string) => {
  const page = await (await browser.newContext({ locale: 'pt-BR' })).newPage()
  const account = await login(page, name, email)
  return { page, ...account }
}
const openAdmin = async (browser: Browser) =>
  (await openAs(browser, 'Chefe', ADMIN_EMAIL)).page
const menu = (page: Page, name: string) =>
  page.getByRole('link', { name, exact: true })

async function setEditor(admin: Page, email: string, forms: string[]) {
  await admin.goto('/administracao/usuarios')
  await admin.getByLabel('Pesquisar usuário').fill(email)
  await admin.getByRole('button', { name: /^Editar o acesso/ }).click()
  await chooseOption(admin, 'Nível de acesso', 'Editor')
  if (forms.length > 0) {
    await admin.getByLabel('Formulários que pode ver').click()
    for (const form of forms)
      await admin.getByRole('checkbox', { name: form }).click()
    await admin.keyboard.press('Escape')
  }
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(admin.getByRole('dialog')).toHaveCount(0)
}

test('professor não vê nem alcança a administração', async ({ page }) => {
  await login(page)
  await expect(page.getByText('Controle', { exact: true })).toHaveCount(0)
  for (const path of [
    'reservas',
    'formularios',
    'formularios/novo',
    'formularios/laboratorio',
    'mural',
    'turnos',
    'convite',
    'emails',
    'emails/novo',
    'comunicados',
    'usuarios',
    'webhooks',
    'auditoria',
  ]) {
    await page.goto(`/administracao/${path}`)
    await expect(page).toHaveURL('/')
  }
  const statuses = await page.evaluate(() =>
    Promise.all(
      [
        ['POST', 'comunicados'],
        ['PUT', 'comunicados/x'],
      ].map(
        async ([method, path]) =>
          (await fetch(`/api/administracao/${path}`, { method, body: '{}' }))
            .status,
      ),
    ),
  )
  expect(new Set(statuses)).toEqual(new Set([403]))
})

test('editor decide só os pedidos do formulário dele, e tudo fica na auditoria', async ({
  browser,
}) => {
  const { page: teacher } = await openAs(browser, 'Ana')
  const token = await reserveEquipment(teacher, 'Sala 40')
  const { page: editor, email } = await openAs(browser, 'Edu')
  const admin = await openAdmin(browser)
  await setEditor(admin, email, [])
  await editor.goto('/administracao/reservas')
  await expect(
    editor.getByText('Nenhum formulário ligado ao seu acesso'),
  ).toBeVisible()
  await setEditor(admin, email, ['Espaços especializados'])

  await editor.goto('/administracao/reservas')
  await expect(editor.getByText(token)).toHaveCount(0)

  await setEditor(admin, email, ['Itens'])
  await editor.reload()
  await expect(menu(editor, 'Reservas')).toBeVisible()
  await expect(menu(editor, 'Permissões')).toHaveCount(0)
  await expect(menu(editor, 'Auditoria')).toHaveCount(0)
  await expect(
    editor.getByRole('list', { name: 'Você cuida de' }),
  ).toContainText('Itens')
  await openFilters(editor)
  await editor.getByLabel('Pesquisa').fill(token)
  await expect(
    editor.getByRole('row').filter({ hasText: token }),
  ).toContainText('Ana Souza')
  await editor.getByRole('button', { name: `Ver o pedido ${token}` }).click()
  await editor.getByRole('button', { name: 'Confirmar' }).click()
  await expect(
    editor.getByRole('row').filter({ hasText: token }),
  ).toContainText('Confirmado')

  await teacher.goto('/solicitacoes')
  await expect(
    teacher.getByRole('row').filter({ hasText: token }),
  ).toContainText('Confirmado')

  await menu(admin, 'Auditoria').click()
  await admin.waitForURL(/auditoria$/)
  await admin.getByLabel('Pesquisa').fill(token)
  await expect(admin.locator('tbody tr')).toHaveCount(2)
  await expect(admin.locator('tbody tr').first()).toContainText('Edu Souza')
  await expect(admin.locator('tbody tr').first()).toContainText(
    'De Aguardando Confirmação para Confirmado',
  )
})

test('administração publica, desativa e desliga o mural', async ({
  browser,
}) => {
  const admin = await openAdmin(browser)
  await menu(admin, 'Mural de avisos').click()
  await admin.getByRole('button', { name: 'Novo aviso' }).click()
  await admin.getByLabel('Título').fill('Sem energia no bloco B')
  await admin.getByLabel('Texto').fill('Manutenção na sexta.')
  await admin.getByLabel('Setor que assina').fill('Infraestrutura')
  await admin.getByRole('switch', { name: /Urgente/ }).click()
  await admin.getByRole('button', { name: 'Salvar' }).click()

  const { page } = await openAs(browser, 'Ana')
  await expect(page.getByRole('article').first()).toContainText(
    'Sem energia no bloco B',
  )

  await admin
    .getByRole('switch', { name: 'Sem energia no bloco B: ativo' })
    .click()
  await expect(admin.getByText('Aviso desativado')).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Mural de avisos' }),
  ).toBeVisible()
  await expect(page.getByText('Sem energia no bloco B')).toHaveCount(0)

  await admin.getByRole('switch', { name: /Mural na tela inicial/ }).click()
  await expect(admin.getByText('Mural desligado')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: /^Olá/ })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Mural de avisos' }),
  ).toHaveCount(0)
  await admin.getByRole('switch', { name: /Mural na tela inicial/ }).click()
  await expect(admin.getByText('Mural ligado')).toBeVisible()
})

test('comunicado com imagem abre uma vez e só para os editores', async ({
  browser,
}) => {
  const admin = await openAdmin(browser)
  const { page: editor, email } = await openAs(browser, 'Edu')
  await setEditor(admin, email, ['Itens'])

  await menu(admin, 'Comunicados').click()
  await admin.getByRole('button', { name: 'Novo comunicado' }).click()
  await admin.getByLabel('Título').fill('Reunião dos editores')
  await admin.getByLabel('Texto').fill('Quinta, às 14h.')
  await admin.getByText('Só editores', { exact: true }).click()
  await admin
    .getByLabel(/^Arraste o arquivo/)
    .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: PNG })
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(
    admin.getByRole('row').filter({ hasText: 'Reunião dos editores' }),
  ).toContainText('Só editores')

  await editor.goto('/')
  const dialog = editor.getByRole('dialog', { name: 'Reunião dos editores' })
  await expect(dialog).toContainText('Quinta, às 14h.')
  const image = dialog.locator('img')
  await expect
    .poll(() =>
      image.evaluate(({ naturalWidth }: HTMLImageElement) => naturalWidth),
    )
    .toBe(1)
  const imageUrl = await image.getAttribute('src')
  const seen = editor.waitForResponse((response: Response) =>
    Boolean(response.request().headers()['next-action']),
  )
  await dialog.getByRole('button', { name: 'Entendi' }).click()
  expect((await seen).status()).toBe(200)
  await editor.reload()
  await expect(editor.getByRole('heading', { name: /^Olá/ })).toBeVisible()
  await expect(dialog).toHaveCount(0)

  const { page: teacher } = await openAs(browser, 'Ana')
  await expect(teacher.getByRole('dialog')).toHaveCount(0)
  expect(
    await teacher.evaluate(async (url) => (await fetch(url!)).status, imageUrl),
  ).toBe(404)

  await admin.reload()
  await admin
    .getByRole('button', { name: 'Excluir Reunião dos editores' })
    .click()
  await admin
    .getByRole('dialog')
    .getByRole('button', { name: 'Excluir' })
    .click()
  await expect(admin.getByText('Nenhum comunicado')).toBeVisible()
})

test('vídeo toca sozinho e repete, e o comunicado do mesmo período pode ser substituído', async ({
  browser,
}) => {
  const admin = await openAdmin(browser)
  await admin.goto('/administracao/comunicados')
  const create = async (title: string, file?: typeof VIDEO) => {
    await admin.getByRole('button', { name: 'Novo comunicado' }).click()
    await admin.getByLabel('Título').fill(title)
    await admin.getByLabel('Texto').fill('Texto do comunicado.')
    if (file) await admin.getByLabel(/^Arraste o arquivo/).setInputFiles(file)
  }
  await create('Campanha antiga')
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(
    admin.getByRole('row').filter({ hasText: 'Campanha antiga' }),
  ).toContainText('No ar')

  await create('Campanha nova', VIDEO)
  await admin.getByRole('button', { name: '7 dias', exact: true }).click()
  await expect(
    admin.getByText('Já existe um comunicado nesse período'),
  ).toBeVisible()
  await admin.getByRole('radio', { name: /^Substituir/ }).check()
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(
    admin.getByRole('row').filter({ hasText: 'Campanha nova' }),
  ).toContainText('No ar')
  await expect(
    admin.getByRole('row').filter({ hasText: 'Campanha antiga' }),
  ).toContainText('Desativado')

  const { page: teacher } = await openAs(browser, 'Ana')
  const dialog = teacher.getByRole('dialog', { name: 'Campanha nova' })
  const video = dialog.locator('video')
  await expect
    .poll(() =>
      video.evaluate(
        ({ paused, currentTime }: HTMLVideoElement) =>
          !paused && currentTime > 0,
      ),
    )
    .toBe(true)
  await teacher.waitForTimeout(1500)
  expect(
    await video.evaluate(
      ({ paused, ended, loop, muted }: HTMLVideoElement) => ({
        paused,
        ended,
        loop,
        muted,
      }),
    ),
  ).toEqual({
    paused: false,
    ended: false,
    loop: true,
    muted: true,
  })
  const url = await video.getAttribute('src')
  const range = await teacher.evaluate(async (path) => {
    const response = await fetch(path!, { headers: { Range: 'bytes=0-3' } })
    return [response.status, (await response.arrayBuffer()).byteLength]
  }, url)
  expect(range).toEqual([206, 4])

  const send = (megabytes: number) =>
    admin.evaluate(
      async ({ path, size }: { path: string; size: number }) => {
        const body = new FormData()
        const data = {
          title: 'Campanha nova',
          description: 'x',
          audience: 'TODOS',
          startsOn: '',
          endsOn: '',
          isActive: true,
        }
        body.append('data', JSON.stringify(data))
        body.append(
          'file',
          new Blob([
            new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]),
            new Uint8Array(size * 1024 * 1024 - 4),
          ]),
          'a.webm',
        )
        const { status } = await fetch(
          path
            .replace('comunicados', 'administracao/comunicados')
            .replace(/\/midia.*/, ''),
          { method: 'PUT', body },
        )
        return [status, (await (await fetch(path)).arrayBuffer()).byteLength]
      },
      { path: url!, size: megabytes },
    )
  expect(await send(15)).toEqual([204, 15 * 1024 * 1024])
  expect((await send(21))[0]).toBe(413)

  await admin.reload()
  for (const title of ['Campanha nova', 'Campanha antiga']) {
    await admin.getByRole('button', { name: `Excluir ${title}` }).click()
    await admin
      .getByRole('dialog')
      .getByRole('button', { name: 'Excluir' })
      .click()
    await expect(admin.getByRole('row').filter({ hasText: title })).toHaveCount(
      0,
    )
  }
})

test('um formulário criado na tela já funciona para o professor', async ({
  browser,
}) => {
  test.slow()
  const admin = await openAdmin(browser)
  await menu(admin, 'Formulários').click()
  await admin.getByRole('link', { name: 'Novo formulário' }).click()
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(
    admin.getByRole('alert').filter({ hasText: 'Corrija antes de salvar' }),
  ).toBeVisible()

  await admin.getByLabel('Nome do formulário').fill('Auditório')
  await admin.getByLabel('Descrição do formulário').fill('Palestras e eventos.')
  await admin.getByRole('switch', { name: 'Ativo' }).click()
  await admin.getByRole('button', { name: 'Editar pergunta Ambiente' }).click()
  await admin.getByRole('button', { name: /^Tipo da pergunta/ }).click()
  await expect(
    admin.getByRole('menuitem', { name: 'Múltipla escolha' }),
  ).toHaveCount(0)
  await admin.getByRole('menuitem', { name: 'Lista suspensa' }).click()
  await admin.getByLabel('Opção 1', { exact: true }).fill('Auditório central')
  await admin.getByRole('button', { name: 'Adicionar pergunta' }).click()
  await admin.getByRole('textbox', { name: 'Pergunta' }).fill('Nome do evento')
  await admin.getByRole('button', { name: 'Adicionar etapa' }).click()
  await admin.getByLabel('Título da etapa 2').fill('Apoio')
  await admin.getByRole('textbox', { name: 'Pergunta' }).fill('Precisa de')
  await admin.getByRole('button', { name: /^Tipo da pergunta/ }).click()
  await admin.getByRole('menuitem', { name: 'Caixas de seleção' }).click()
  await admin.getByLabel('Opção 1', { exact: true }).fill('Som')
  await admin.getByLabel('Opção 1', { exact: true }).press('Enter')
  await admin.keyboard.type('Luz')

  const room = admin.getByRole('button', { name: 'Editar pergunta Ambiente' })
  await room.evaluate((button) => button.scrollIntoView({ block: 'center' }))
  const from = await admin
    .getByRole('button', { name: 'Mover pergunta Nome do evento' })
    .boundingBox()
  const to = await room.boundingBox()
  await admin.mouse.move(from!.x + 10, from!.y + 10)
  await admin.mouse.down()
  await admin.mouse.move(from!.x + 10, to!.y + 40, { steps: 8 })
  await expect
    .poll(async () => (await room.boundingBox())!.y)
    .toBeGreaterThan(to!.y + 20)
  await admin.mouse.up()
  const order = () =>
    admin
      .getByRole('region', { name: 'Etapa 1' })
      .getByRole('button', { name: /^Editar pergunta/ })
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getAttribute('aria-label')?.slice(16)),
      )
  await expect
    .poll(order)
    .toEqual(['Data da reserva', 'Turno', 'Nome do evento', 'Ambiente'])

  await admin.getByRole('tab', { name: 'Configurações' }).click()
  await expect(admin.getByLabel('Endereço', { exact: true })).toHaveValue(
    'auditorio',
  )
  await admin.getByRole('button', { name: 'Trocar a foto do card' }).click()
  await admin
    .getByLabel(/^Enviar sua imagem/)
    .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: PNG })
  await expect(
    admin.getByRole('button', { name: 'Trocar a foto do card' }).locator('img'),
  ).toHaveAttribute('src', /api%2Ffotos/)
  await admin.getByLabel('Prefixo do código', { exact: true }).fill('aud')
  await chooseOption(
    admin,
    'Bloqueio do ambiente',
    'Um pedido por ambiente por dia',
  )
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(admin).toHaveURL(/\/formularios\/auditorio$/)
  await admin.getByRole('tab', { name: 'Configurações' }).click()
  await admin.getByText('Editar em JSON').click()
  await expect(admin.getByLabel('Definição em JSON')).toHaveValue(
    /"id": "nomeDoEvento"/,
  )

  const { page } = await openAs(browser, 'Ana')
  await page.goto('/solicitacoes/nova')
  const photo = page.getByRole('link', { name: /^Auditório/ }).locator('img')
  await expect
    .poll(() =>
      photo.evaluate(({ naturalWidth }: HTMLImageElement) => naturalWidth),
    )
    .toBeGreaterThan(0)
  await page.getByRole('link', { name: /^Auditório/ }).click()
  await pickSchedule(page)
  await chooseOption(page, 'Ambiente', 'Auditório central')
  await page.getByLabel('Nome do evento').fill('Semana da Saúde')
  await page.getByRole('checkbox', { name: 'Luz' }).check()
  await page.getByRole('checkbox', { name: 'Som' }).check()
  await sendReservation(page)
  const token = await expectSuccess(page, 'AUD')
  await page.goto('/solicitacoes')
  await page.getByRole('button', { name: `Ver o pedido ${token}` }).click()
  await expect(page.getByRole('dialog', { name: 'Auditório' })).toContainText(
    'Semana da Saúde',
  )
  await expect(page.getByRole('dialog', { name: 'Auditório' })).toContainText(
    'Som, Luz',
  )
})

test('um turno criado, renomeado e excluído muda os formulários na hora', async ({
  browser,
}) => {
  const admin = await openAdmin(browser)
  const { page } = await openAs(browser, 'Ana')
  const listShifts = async () => {
    await page.goto('/solicitacoes/nova/equipamento')
    await page.getByLabel('Turno', { exact: true }).click()
    return page.getByRole('option')
  }
  await menu(admin, 'Turnos').click()
  await admin.getByRole('button', { name: 'Novo turno' }).click()
  const dialog = admin.getByRole('dialog')
  await dialog.getByLabel('Nome').fill('Corujão')
  await dialog.getByLabel('Começa às').fill('21:00')
  await dialog.getByLabel('Termina às').fill('23:00')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toContainText('bate com o turno Noturno')
  await dialog.getByLabel('Começa às').fill('22:00')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(await listShifts()).toHaveText([
    MORNING,
    'Vespertino (13:00 às 17:00)',
    NIGHT,
    'Corujão (22:00 às 23:00)',
  ])

  await admin.getByRole('button', { name: 'Editar Corujão' }).click()
  await dialog.getByLabel('Nome').fill('Madrugada')
  await dialog.getByRole('button', { name: 'Salvar' }).click()
  await expect(dialog).toHaveCount(0)
  await expect((await listShifts()).last()).toHaveText(
    'Madrugada (22:00 às 23:00)',
  )

  await admin.getByRole('button', { name: 'Excluir Madrugada' }).click()
  await dialog.getByRole('button', { name: 'Excluir' }).click()
  await expect(admin.getByText('Turno excluído')).toBeVisible()
  await expect(await listShifts()).toHaveCount(3)
})

interface AgendaEvent {
  subject: string
  body: { content: string }
  start: { dateTime: string }
  end: { dateTime: string }
  attendees: { type: string; emailAddress: { address: string } }[]
  organizer: string
  isCancelled: boolean
}

test('confirmar a reserva cria o evento na agenda com o texto personalizado, e negar cancela', async ({
  browser,
}) => {
  test.slow()
  const admin = await openAdmin(browser)
  const { page: teacher, email } = await openAs(browser, 'Ana')
  const { email: editorEmail } = await openAs(browser, 'Edu')
  await setEditor(admin, editorEmail, ['Itens'])

  await menu(admin, 'Convite da agenda').click()
  const title = admin.getByLabel('Título')
  const preview = admin.getByRole('region', { name: 'Como fica na agenda' })
  await expect(title).toHaveValue('[SpaceFlow] {{room}}')
  await title.fill('[SpaceFlow] ')
  await admin
    .getByRole('button', { name: 'Código do pedido' })
    .dragTo(title, { targetPosition: { x: 300, y: 18 } })
  await expect(title).toHaveValue('[SpaceFlow] {{code}}')
  await title.press('End')
  await title.pressSequentially(' em ')
  await admin.getByRole('button', { name: 'Espaço', exact: true }).click()
  await expect(
    preview.getByText('[SpaceFlow] IT-42 em Laboratório de Informática 1'),
  ).toBeVisible()
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(admin.getByText('Convite salvo')).toBeVisible()

  const room = `Sala da agenda ${Date.now()}`
  const token = await reserveEquipment(teacher, room)
  const findEvent = async () => {
    const response = await admin.request.get('http://localhost:3201/eventos')
    return ((await response.json()) as AgendaEvent[]).find(
      ({ subject }) => subject === `[SpaceFlow] ${token} em ${room}`,
    )
  }
  const decide = async (name: string) => {
    await admin.goto(`/administracao/reservas?search=${token}`)
    await admin.getByRole('button', { name: `Ver o pedido ${token}` }).click()
    await admin.getByRole('button', { name }).click()
  }
  await decide('Confirmar')
  await expect.poll(findEvent).toMatchObject({
    organizer: 'agenda@empresa.com.br',
    isCancelled: false,
    start: { dateTime: expect.stringMatching(/T10:00:00$/) },
    end: { dateTime: expect.stringMatching(/T15:00:00$/) },
    body: { content: expect.stringContaining('Item: Notebook') },
  })
  const attendees = (await findEvent())!.attendees.map(
    ({ type, emailAddress }) => [type, emailAddress.address],
  )
  expect(attendees).toContainEqual(['required', email])
  expect(attendees).toContainEqual(['optional', editorEmail])

  await decide('Negar')
  await expect.poll(async () => (await findEvent())?.isCancelled).toBe(true)
  await menu(admin, 'Convite da agenda').click()
  await expect(admin.getByText('Convites que não saíram')).toHaveCount(0)
  await admin.getByRole('button', { name: 'Usar o texto padrão' }).click()
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(admin.getByText('Convite salvo')).toBeVisible()
})

interface Email {
  to: string
  subject: string
  html: string
}

test('cria um template no editor e ele chega no lugar do padrão quando o pedido é confirmado', async ({
  browser,
}) => {
  test.slow()
  const admin = await openAdmin(browser)
  const { page: teacher, email } = await openAs(browser, 'Ana')
  const findEmails = async (address: string) => {
    const response = await admin.request.get('http://localhost:3201/emails')
    return ((await response.json()) as Email[]).filter(
      ({ to }) => to === address,
    )
  }
  const findSubjects = async () =>
    (await findEmails(email)).map(({ subject }) => subject)
  await expect.poll(findSubjects).toContain('Boas-vindas ao SpaceFlow, Ana')

  await menu(admin, 'Templates de e-mail').click()
  await expect(
    admin.getByRole('article', { name: 'Reserva confirmada' }),
  ).toBeVisible()
  await admin.getByRole('link', { name: 'Novo template' }).click()
  await admin.getByRole('button', { name: /^Reserva confirmada/ }).click()
  const name = `Itens confirmados ${Date.now()}`
  await admin.getByLabel('Nome do template').fill(name)
  await admin.getByLabel('Só nestes formulários', { exact: true }).click()
  await admin.getByRole('checkbox', { name: 'Itens' }).click()
  await admin.keyboard.press('Escape')
  await admin
    .getByRole('textbox', { name: 'Assunto' })
    .fill('{{firstName}}, retire o item do pedido {{code}}')

  await admin.getByRole('group', { name: 'Bloco 4: Texto' }).click()
  const text = admin.getByRole('textbox', { name: 'Texto do bloco' })
  await text.press('ControlOrMeta+a')
  await text.pressSequentially('Leve o crachá, ')
  await admin.getByRole('button', { name: 'Inserir dado', exact: true }).click()
  await admin
    .getByRole('dialog')
    .getByRole('button', { name: 'Primeiro nome' })
    .click()
  await text.press('ControlOrMeta+a')
  await admin.getByRole('button', { name: 'Itálico' }).click()
  await chooseOption(admin, 'Fonte', 'Georgia')
  await chooseOption(admin, 'Tamanho da letra', '24')

  await admin.getByRole('button', { name: 'Visualizar' }).click()
  await expect(
    admin.frameLocator('iframe').getByText('Leve o crachá,'),
  ).toBeVisible()
  await admin.keyboard.press('Escape')
  await admin.getByRole('button', { name: 'Enviar teste' }).click()
  await expect(
    admin.getByText(`Teste enviado para ${ADMIN_EMAIL}`),
  ).toBeVisible()
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(admin).toHaveURL(/\/administracao\/emails\/(?!novo)[^/]+$/)

  const token = await reserveEquipment(teacher, 'Sala do e-mail')
  await expect.poll(findSubjects).toContain(`Confirmação de Reserva - ${token}`)
  await admin.goto(`/administracao/reservas?search=${token}`)
  await admin.getByRole('button', { name: `Ver o pedido ${token}` }).click()
  await admin.getByRole('button', { name: 'Confirmar' }).click()
  const subject = `Ana, retire o item do pedido ${token}`
  await expect.poll(findSubjects).toContain(subject)
  expect(await findSubjects()).not.toContain(`Reserva confirmada - ${token}`)
  const { html } = (await findEmails(email)).find(
    (message) => message.subject === subject,
  )!
  expect(html).toContain('Leve o crachá,')
  expect(html).toContain('Georgia')
  expect(html).toContain('24px')
  expect(html).toMatch(/<em|font-style:\s*italic/)
  expect(html).not.toContain('{{')

  await admin.goto('/administracao/emails')
  await admin.getByRole('link', { name, exact: true }).click()
  await admin.getByRole('button', { name: 'HTML', exact: true }).click()
  const code = admin.getByRole('textbox', { name: 'HTML do e-mail' })
  await expect(code).toContainText('{{firstName}}')
  await code.press('ControlOrMeta+a')
  await code.pressSequentially('<h1>Oi, {{fir')
  await admin.getByRole('option', { name: /firstName/ }).click()
  await code.press('End')
  await admin.getByRole('button', { name: 'Imagem ou GIF' }).click()
  await admin
    .getByLabel(/^Enviar sua imagem/)
    .setInputFiles({ name: 'logo.gif', mimeType: 'image/gif', buffer: GIF })
  await expect(code).toContainText('/api/fotos/')
  const result = admin.frameLocator('iframe[title="Resultado do HTML"]')
  await expect(result.getByRole('heading')).toContainText('Oi, Ana')
  await admin.getByRole('button', { name: 'Salvar' }).click()
  await expect(admin.getByText('Template salvo')).toBeVisible()
  await admin.getByRole('button', { name: 'Enviar teste' }).click()
  const findTest = async () =>
    (await findEmails(ADMIN_EMAIL)).findLast(({ subject }) =>
      subject.startsWith('[Teste] Chefe'),
    )
  await expect
    .poll(async () => (await findTest())?.html)
    .toMatch(/<h1>Oi, Chefe[^]*src="cid:/)
  await admin.getByRole('button', { name: 'Blocos' }).click()
  await admin.getByRole('button', { name: 'Voltar para os blocos' }).click()
  await expect(
    admin.getByRole('group', { name: 'Bloco 4: Texto' }),
  ).toBeVisible()
  await admin.getByRole('button', { name: 'Desfazer' }).click()
  await expect(code).toContainText('Oi, {{firstName}}')

  await admin.goto('/administracao/emails')
  const card = admin.getByRole('article', { name, exact: true })
  await expect(card).toContainText('1 envio')
  await card.getByRole('switch', { name: `Enviar ${name}` }).click()
  await expect(admin.getByText('Template desligado')).toBeVisible()
  const removeTemplate = async (title: string) => {
    await admin.getByRole('button', { name: `Mais ações de ${title}` }).click()
    await admin.getByRole('menuitem', { name: 'Excluir' }).click()
    await admin.getByRole('button', { name: 'Excluir', exact: true }).click()
    await expect(
      admin.getByRole('article', { name: title, exact: true }),
    ).toHaveCount(0)
  }
  await card.getByRole('button', { name: `Mais ações de ${name}` }).click()
  await admin.getByRole('menuitem', { name: 'Duplicar' }).click()
  await removeTemplate(`Cópia de ${name}`)
  await removeTemplate(name)
})

interface Received {
  path?: string
  headers: IncomingHttpHeaders
  body: string
  json: {
    id: string
    event: string
    actor: { email: string }
    data: Record<string, unknown>
  }
}

async function openReceiver() {
  const received: Received[] = []
  const server = createServer(async (request, response) => {
    const body = Buffer.concat(await Array.fromAsync(request)).toString()
    received.push({
      path: request.url,
      headers: request.headers,
      body,
      json: JSON.parse(body),
    })
    response.writeHead(request.url === '/quebrado' ? 500 : 200).end()
  })
  await new Promise<void>((done) => server.listen(0, done))
  const at = (path: string) => received.filter((item) => item.path === path)
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}`,
    at,
    close: () => server.close(),
  }
}

test('webhook do sistema recebe tudo, o pessoal só o que é da pessoa, e os envios ficam no histórico', async ({
  browser,
}) => {
  test.slow()
  const receiver = await openReceiver()
  const admin = await openAdmin(browser)
  await menu(admin, 'Webhooks').click()
  const create = async (
    name: string,
    path: string,
    scope: string,
    events?: string[],
  ) => {
    await admin.getByRole('button', { name: 'Novo webhook' }).click()
    await admin.getByLabel('Nome').fill(name)
    await admin
      .getByLabel('Endereço (URL)', { exact: true })
      .fill(receiver.url + path)
    await admin.getByRole('dialog').getByText(scope, { exact: true }).click()
    await expect(admin.getByRole('radio', { name: scope })).toBeChecked()
    if (events) {
      await admin.getByRole('switch', { name: /^Todos os eventos/ }).click()
      await admin.getByRole('button', { name: 'Salvar' }).click()
      await expect(
        admin.getByRole('dialog').getByText('Escolha pelo menos um evento'),
      ).toBeVisible()
      for (const event of events)
        await admin.getByRole('checkbox', { name: event }).click()
      await expect(
        admin
          .getByText('Escolha pelo menos um evento')
          .and(admin.locator('#eventos-erro')),
      ).toHaveCount(0)
    }
    await admin.getByRole('button', { name: 'Salvar' }).click()
    await expect(admin.getByRole('dialog')).toHaveCount(0)
  }
  await create('Sistema', '/tudo', 'O sistema todo', [
    'Fez um pedido',
    'Mudou o status de um pedido',
  ])
  await create('Pessoal', '/meu', 'Só eu')
  await create('Quebrado', '/quebrado', 'O sistema todo', ['Fez um pedido'])
  const row = (name: string) => admin.getByRole('row').filter({ hasText: name })
  await expect(row('Pessoal')).toContainText('Só eu')

  const { page: teacher, email } = await openAs(browser, 'Ana')
  const token = await reserveEquipment(teacher, 'Sala 77')
  await expect.poll(() => receiver.at('/tudo').length).toBe(1)
  const [created] = receiver.at('/tudo')
  expect(created.json).toMatchObject({
    event: 'reservation.created',
    target: token,
    actor: { email },
    data: {
      code: token,
      space: 'Sala 77',
      status: 'Aguardando Confirmação',
      requester: { email },
    },
  })

  await row('Sistema').getByRole('button', { name: 'Editar Sistema' }).click()
  const secret = await admin.getByLabel('Chave de assinatura').inputValue()
  await admin.keyboard.press('Escape')
  const signature = createHmac('sha256', secret)
    .update(`${created.headers['x-spaceflow-timestamp']}.${created.body}`)
    .digest('hex')
  expect(created.headers['x-spaceflow-signature']).toBe(`sha256=${signature}`)

  await admin.goto('/administracao/reservas')
  await openFilters(admin)
  await admin.getByLabel('Pesquisa').fill(token)
  await admin.getByRole('button', { name: `Ver o pedido ${token}` }).click()
  await admin.getByRole('button', { name: 'Confirmar' }).click()
  await expect
    .poll(() => receiver.at('/meu').map(({ json }) => json.event))
    .toContain('reservation.status_changed')
  await expect
    .poll(() => receiver.at('/tudo').at(-1)?.json.data)
    .toMatchObject({
      status: 'Confirmado',
      previousStatus: 'Aguardando Confirmação',
    })
  expect(
    receiver.at('/meu').filter(({ json }) => json.actor.email === email),
  ).toEqual([])

  await expect
    .poll(() => receiver.at('/quebrado').length, { timeout: 20_000 })
    .toBe(3)
  await admin.goto('/administracao/webhooks')
  await expect(row('Quebrado')).toContainText('Falhou500')
  await admin.getByRole('button', { name: 'Ver os envios de Quebrado' }).click()
  const history = admin.getByRole('dialog')
  await history.getByText('reservation.created', { exact: true }).click()
  await expect(history).toContainText('O endereço respondeu 500 · 3 tentativas')
  await expect(history.locator('pre')).toContainText(token)
  await history.getByRole('button', { name: 'Reenviar' }).click()
  await expect.poll(() => receiver.at('/quebrado').length).toBe(4)
  expect(
    new Set(receiver.at('/quebrado').map(({ json }) => json.id)).size,
  ).toBe(1)
  await admin.keyboard.press('Escape')

  await row('Sistema').getByRole('button', { name: 'Testar Sistema' }).click()
  await expect(admin.getByText('Teste entregue')).toBeVisible()
  expect(receiver.at('/tudo').at(-1)?.json.event).toBe('webhook.test')

  const before = receiver.at('/tudo').length
  await admin.getByRole('switch', { name: 'Sistema: ativo' }).click()
  await expect(admin.getByText('Webhook desativado')).toBeVisible()
  await reserveEquipment(teacher, 'Sala 78')
  await expect.poll(() => receiver.at('/quebrado').length).toBeGreaterThan(4)
  expect(receiver.at('/tudo')).toHaveLength(before)

  for (const name of ['Sistema', 'Pessoal', 'Quebrado']) {
    await admin.getByRole('button', { name: `Excluir ${name}` }).click()
    await admin.getByRole('button', { name: 'Excluir', exact: true }).click()
    await expect(row(name)).toHaveCount(0)
  }
  receiver.close()
})

test('a tabela de permissões muda na hora o que o editor vê no início e nas reservas', async ({
  browser,
}) => {
  test.slow()
  const { page: teacher } = await openAs(browser, 'Ana')
  const room = `Sala da régua ${Date.now()}`
  await teacher.goto('/solicitacoes/nova/equipamento')
  await pickSchedule(teacher)
  const [day, month, year] = (
    await teacher.getByLabel('Data da reserva').innerText()
  ).split('/')
  await teacher.getByLabel('Ambiente').fill(room)
  await chooseOption(teacher, 'Item', 'Notebook')
  await sendReservation(teacher)
  const token = await expectSuccess(teacher, 'EQP')
  await teacher.goto('/')
  await expect(teacher.getByText(room)).toBeVisible()
  await expect(
    teacher.getByRole('navigation', { name: 'Visão do início' }),
  ).toHaveCount(0)

  const admin = await openAdmin(browser)
  const { page: editor, email } = await openAs(browser, 'Edu')
  await setEditor(admin, email, ['Salas com computadores'])
  const ruler = editor.getByRole('region', { name: 'Régua do dia' })
  await editor.goto(`/?day=${year}-${month}-${day}`)
  await expect(
    ruler.getByRole('group', { name: 'Salas com computadores' }),
  ).toBeVisible()
  await expect(ruler.getByRole('group', { name: 'Itens' })).toHaveCount(0)
  await expect(editor.getByText(room)).toHaveCount(0)

  await setEditor(admin, email, ['Selecionar todos'])
  const more = admin.getByRole('button', {
    name: /^Mais \d+ formulários de Edu/,
  })
  await more.hover()
  await expect(admin.getByRole('tooltip')).toContainText('Itens')

  await editor.reload()
  await ruler.getByRole('button', { name: new RegExp(room) }).click()
  const selected = editor.getByRole('region', { name: 'Pedido selecionado' })
  await expect(selected).toContainText('Ana Souza')
  await selected.getByRole('button', { name: `Ver o pedido ${token}` }).click()
  await editor.getByRole('button', { name: 'Confirmar' }).click()
  await expect(selected).toContainText('Confirmado')
  await ruler.getByRole('button', { name: 'Voltar para hoje' }).click()
  await expect(editor).toHaveURL('/')

  await editor.getByRole('link', { name: 'Minhas reservas' }).click()
  await expect(editor.getByText('Nenhuma reserva marcada')).toBeVisible()

  await setEditor(admin, email, ['Itens'])
  await editor.goto('/administracao/reservas')
  await expect(editor.getByText(token)).toHaveCount(0)
})

test('pedidos marcados saem num PDF só, e cada pessoa só exporta os que pode ver', async ({
  browser,
}) => {
  test.slow()
  const { page: teacher } = await openAs(browser, 'Ana')
  const room = `Sala do PDF ${Date.now()}`
  const tokens = [
    await reserveEquipment(teacher, room),
    await reserveEquipment(teacher, room),
  ]
  const { page: other } = await openAs(browser, 'Bia')
  const getStatus = (person: Page) =>
    person.evaluate(
      async (path: string) => (await fetch(path)).status,
      `/api/pedidos/pdf?code=${tokens[0]}`,
    )
  expect(await getStatus(teacher)).toBe(200)
  expect(await getStatus(other)).toBe(404)

  const admin = await openAdmin(browser)
  await admin.goto(`/administracao/reservas?search=${encodeURIComponent(room)}`)
  await admin
    .getByRole('checkbox', { name: `Selecionar o pedido ${tokens[0]}` })
    .click()
  const bar = admin.getByRole('region', { name: 'Pedidos selecionados' })
  await expect(bar).toContainText('1 selecionado')
  await admin
    .getByRole('checkbox', { name: 'Selecionar os pedidos desta página' })
    .click()
  await expect(bar).toContainText('2 selecionados')

  const downloading = admin.waitForEvent('download')
  await bar.getByRole('button', { name: 'Baixar PDF' }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(
    /^pedidos-\d{4}-\d{2}-\d{2}\.pdf$/,
  )
  expect(
    readFileSync(await download.path())
      .toString('latin1')
      .match(/\/Type \/Page\b/g),
  ).toHaveLength(2)
  await bar.getByRole('button', { name: 'Limpar' }).click()
  await expect(bar).toHaveCount(0)

  await admin.getByRole('button', { name: `Ver o pedido ${tokens[0]}` }).click()
  const printing = admin.waitForResponse((response: Response) =>
    response.url().includes('/api/pedidos/pdf'),
  )
  await admin
    .getByRole('dialog')
    .getByRole('button', { name: 'Imprimir' })
    .click()
  expect((await printing).headers()['content-type']).toBe('application/pdf')
  await expect(admin.locator('#impressao')).toHaveAttribute('src', /^blob:/)
})

test('o início se atualiza a cada minuto, sem trocar de tela', async ({
  browser,
}) => {
  const admin = await openAdmin(browser)
  await admin.clock.install()
  await admin.goto('/')
  const pending = admin
    .getByText('Solicitações pendentes', { exact: true })
    .locator('xpath=following-sibling::*[1]')
  const before = Number(await pending.textContent())

  const { page: teacher } = await openAs(browser, 'Ana')
  await reserveEquipment(teacher, 'Sala 90')
  await expect(pending).toHaveText(String(before))
  await admin.clock.fastForward(60_000)
  await expect(pending).toHaveText(String(before + 1))
})
