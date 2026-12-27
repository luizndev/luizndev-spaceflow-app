import type { EmailTemplate } from '@/schemas/email-template.schema'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'
import type { SessionUser } from '@/types/user.types'
import { createBlock } from '@/modules/emails/email-blocks'
import {
  createForumTemplate,
  createStarterTemplate,
} from '@/modules/emails/starter-templates'
import {
  BOLD,
  paragraph,
  richText,
  styled,
  variable,
} from '@/modules/emails/rich-text'
import { createEmailTemplateUseCases } from '@/server/use-cases/admin/manage-email-templates.use-case'
import { createSendTriggeredEmails } from '@/server/use-cases/emails/send-triggered-emails.use-case'
import {
  createFakeAudit,
  createFakeEmailTemplates,
  createFakeForms,
  createFakeMailer,
  createFakeTransaction,
  createFakeUsers,
} from '../../support/fakes'
import { partial } from '../../support/partial'

const APP_URL = 'https://portal.exemplo.com'
const ana = {
  id: 'ana',
  name: 'Ana Souza',
  givenName: 'Ana',
  email: 'ana@empresa.com.br',
  jobTitle: 'Docente',
  role: 'PROFESSOR' as const,
}
const edu = {
  id: 'edu',
  name: 'Edu Lima',
  email: 'edu@empresa.com.br',
  role: 'EDITOR' as const,
  formIds: ['laboratorio'],
}
const admin = partial<SessionUser>({
  id: 'adm',
  name: 'Adm',
  email: 'adm@empresa.com.br',
  role: 'ADMIN',
})
const values = {
  code: 'IT-1',
  room: 'Sala 1',
  date: '10/03/2026',
  form: 'Salas',
}
const photos = partial<PhotoRepository>({
  findById: async (id) =>
    id === 'abc'
      ? { id, content: new Uint8Array([1, 2]), contentType: 'image/png' }
      : null,
})

const withBlocks = (
  template: EmailTemplate,
  ...blocks: EmailTemplate['design']['blocks']
): EmailTemplate => ({
  ...template,
  design: { ...template.design, blocks },
})

function setup(templates: EmailTemplate[]) {
  const emailTemplates = createFakeEmailTemplates(templates)
  const mailer = createFakeMailer()
  const send = createSendTriggeredEmails({
    emailTemplates,
    users: createFakeUsers([ana, edu]),
    photos,
    mailer,
    appUrl: APP_URL,
    delays: [0, 1],
  })
  return { emailTemplates, mailer, send }
}

describe('enviar pelo gatilho', () => {
  const created = createStarterTemplate('reservation.created')

  it('preenche os dados da pessoa e da reserva, com os textos escapados', async () => {
    const { emailTemplates, mailer, send } = setup([created])
    await send({
      trigger: 'reservation.created',
      to: { id: 'ana', name: 'Ana Souza', email: ana.email },
      values: { ...values, room: '<b>Sala</b>' },
      answers: [{ label: 'Software', value: 'Office\n<i>Blender</i>' }],
      cc: ['ti@empresa.com.br'],
    })
    expect(mailer.sent).toHaveLength(1)
    expect(mailer.sent[0]).toMatchObject({
      to: ana.email,
      cc: ['ti@empresa.com.br'],
      subject: 'Solicitação recebida - IT-1',
      idempotencyKey: expect.any(String),
    })
    const { html } = mailer.sent[0]
    expect(html).toContain('&lt;b&gt;Sala&lt;/b&gt;')
    expect(html).toContain('&lt;i&gt;Blender&lt;/i&gt;')
    expect(html).toContain(`href="${APP_URL}/solicitacoes"`)
    expect(html).not.toContain('{{')
    expect(emailTemplates.items[0].sentCount).toBe(1)
  })

  it('o template de um formulário substitui o geral só naquele formulário', async () => {
    const { mailer, send } = setup([
      created,
      createForumTemplate(['equipamento']),
    ])
    const event = {
      trigger: 'reservation.created' as const,
      to: ana,
      values,
    }
    await send({ ...event, formId: 'equipamento' })
    await send({ ...event, formId: 'laboratorio' })
    expect(mailer.sent.map(({ subject }) => subject)).toEqual([
      'Confirmação de Reserva - IT-1',
      'Solicitação recebida - IT-1',
    ])
  })

  it('não envia nada com o template desligado', async () => {
    const { mailer, send } = setup([{ ...created, isActive: false }])
    await send({ trigger: 'reservation.created', to: ana, values })
    expect(mailer.sent).toHaveLength(0)
  })

  it('o pedido para avaliar vai para quem edita o formulário', async () => {
    const { mailer, send } = setup([
      createStarterTemplate('reservation.review_requested'),
    ])
    await send({
      trigger: 'reservation.review_requested',
      to: { editorsOf: 'laboratorio' },
      values: { ...values, requester: 'Ana Souza' },
    })
    expect(mailer.sent.map(({ to }) => to)).toEqual([edu.email])
    expect(mailer.sent[0].html).toContain('Edu')
  })

  it('leva a foto enviada dentro do e-mail e usa endereço completo nas outras', async () => {
    const { mailer, send } = setup([
      withBlocks(
        created,
        createBlock('image', { src: 'enviada:abc' }),
        createBlock('image', { src: 'sala', href: '{{portalLink}}' }),
        createBlock('image', { src: 'https://site.com/a.png' }),
      ),
    ])
    await send({ trigger: 'reservation.created', to: ana, values })
    const { html, images } = mailer.sent[0]
    expect(images).toEqual([expect.objectContaining({ id: 'abc' })])
    expect(html).toContain('src="cid:abc"')
    expect(html).toContain(`src="${APP_URL}/ambientes/sala.jpg"`)
    expect(html).toContain('src="https://site.com/a.png"')
  })

  it('manda o HTML escrito à mão, com os dados, a foto e a prévia', async () => {
    const { mailer, send } = setup([
      {
        ...created,
        preheader: 'Pedido {{code}}',
        html: '<h1>{{firstName}}</h1><img src="/api/fotos/abc" /><a href="{{requestsLink}}">Ver</a>{{answersTable}}',
      },
    ])
    await send({
      trigger: 'reservation.created',
      to: ana,
      values: { ...values, room: '<b>Sala</b>' },
      answers: [{ label: 'Software', value: 'Office' }],
    })
    const { html, images, subject } = mailer.sent[0]
    expect(subject).toBe('Solicitação recebida - IT-1')
    expect(images).toEqual([expect.objectContaining({ id: 'abc' })])
    expect(html).toContain('<h1>Ana</h1><img src="cid:abc" />')
    expect(html).toContain(`href="${APP_URL}/solicitacoes"`)
    expect(html).toContain('Pedido IT-1</div>')
    expect(html).toContain('Office</td>')
    expect(html).not.toContain('Recebemos sua solicitação')
  })

  it('aplica fonte, tamanho, cor, itálico, listas e links do texto', async () => {
    const { mailer, send } = setup([
      withBlocks(
        created,
        createBlock('text', {
          content: richText(
            paragraph(
              [
                styled(
                  'Oi',
                  BOLD,
                  { type: 'italic' },
                  {
                    type: 'textStyle',
                    attrs: {
                      color: '#dc2626',
                      fontSize: '32px',
                      fontFamily: "Georgia, 'Times New Roman', serif",
                    },
                  },
                ),
                variable('code', [
                  { type: 'underline' },
                  { type: 'link', attrs: { href: '{{requestsLink}}' } },
                ]),
              ],
              { align: 'right' },
            ),
            {
              type: 'orderedList',
              content: [
                {
                  type: 'listItem',
                  content: [paragraph([styled('um', { type: 'strike' })])],
                },
              ],
            },
          ),
        }),
      ),
    ])
    await send({ trigger: 'reservation.created', to: ana, values })
    const { html } = mailer.sent[0]
    expect(html).toMatch(/font-size:32px/)
    expect(html).toMatch(/color:#dc2626/)
    expect(html).toMatch(/Georgia/)
    expect(html).toMatch(/text-align:right/)
    expect(html).toContain('<em>')
    expect(html).toContain('<s>um</s>')
    expect(html).toMatch(/<ol/)
    expect(html).toMatch(/<a href="https:\/\/portal.exemplo.com\/solicitacoes"/)
  })

  it('tenta de novo e, se não der, guarda o motivo sem derrubar o pedido', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { emailTemplates, mailer, send } = setup([created])
    const deliver = vi
      .spyOn(mailer, 'send')
      .mockRejectedValue(new Error('serviço fora'))
    await send({ trigger: 'reservation.created', to: ana, values })
    expect(deliver).toHaveBeenCalledTimes(2)
    expect(emailTemplates.items[0].lastError).toBe('serviço fora')
    emailTemplates.listActive = async () => {
      throw new Error('banco fora')
    }
    await expect(
      send({ trigger: 'reservation.created', to: ana, values }),
    ).resolves.toBeUndefined()
  })
})

describe('administrar templates', () => {
  function setupAdmin(templates: EmailTemplate[] = []) {
    const emailTemplates = createFakeEmailTemplates(templates)
    const audit = createFakeAudit()
    const mailer = createFakeMailer()
    const useCases = createEmailTemplateUseCases({
      transaction: createFakeTransaction({ emailTemplates, audit }),
      forms: createFakeForms(),
      photos,
      mailer,
      appUrl: APP_URL,
    })
    return { ...useCases, emailTemplates, audit, mailer }
  }
  const login = createStarterTemplate('user.login')

  it('cria, altera, liga, duplica e exclui, com registro na auditoria', async () => {
    const app = setupAdmin()
    const { id } = await app.createEmailTemplate(
      { ...login, formIds: ['laboratorio'] },
      admin,
    )
    expect(app.emailTemplates.items[0].formIds).toEqual([])
    await app.updateEmailTemplate(id, { ...login, name: 'Entrada' }, admin)
    await app.setEmailTemplateActive(id, false, admin)
    const copy = await app.duplicateEmailTemplate(id, admin)
    expect(app.emailTemplates.items[1]).toMatchObject({
      id: copy.id,
      name: 'Cópia de Entrada',
      isActive: false,
      sentCount: 0,
    })
    await app.deleteEmailTemplate(id, admin)
    expect(app.emailTemplates.items).toHaveLength(1)
    expect(app.audit.records.map(({ action }) => action)).toEqual([
      'EMAIL_CRIADO',
      'EMAIL_ALTERADO',
      'EMAIL_ALTERADO',
      'EMAIL_CRIADO',
      'EMAIL_EXCLUIDO',
    ])
    await expect(app.deleteEmailTemplate(id, admin)).rejects.toMatchObject({
      status: 404,
    })
  })

  it('a prévia usa dados de exemplo e não envia', async () => {
    const app = setupAdmin()
    const { subject, html } = await app.previewEmailTemplate(
      createStarterTemplate('reservation.confirmed'),
    )
    expect(subject).toBe('Reserva confirmada - IT-42')
    expect(html).toContain('Laboratório de Informática 1')
    expect(app.mailer.sent).toHaveLength(0)
  })

  it('transforma os blocos em HTML com as chaves, e o HTML gera o mesmo e-mail', async () => {
    const app = setupAdmin()
    const template = createStarterTemplate('reservation.created')
    const { html } = await app.exportEmailHtml(template)
    for (const key of ['firstName', 'room', 'code', 'answersTable'])
      expect(html).toContain(`{{${key}}}`)
    expect(html).toContain('href="{{requestsLink}}"')
    expect(html).not.toMatch(/<!--(html|\s*\/?\$?\s*)-->/)
    expect(html.split('\n').length).toBeGreaterThan(40)

    const preview = await app.previewEmailTemplate({ ...template, html })
    expect(preview.html).toContain('Laboratório de Informática 1')
    expect(preview.html).toContain('AutoCAD')
    expect(preview.html).not.toContain('{{')
  })

  it('o teste vai para quem pediu, com o motivo se falhar', async () => {
    const app = setupAdmin()
    await expect(app.sendTestEmail(login, admin)).resolves.toEqual({
      to: admin.email,
      isDelivered: true,
    })
    expect(app.mailer.sent[0]).toMatchObject({
      to: admin.email,
      subject: '[Teste] Novo acesso à sua conta do SpaceFlow',
    })
    app.mailer.send = async () => {
      throw new Error('domínio não verificado')
    }
    await expect(app.sendTestEmail(login, admin)).rejects.toMatchObject({
      status: 502,
      message: 'domínio não verificado',
    })
  })
})
