import type {
  DeliveryResult,
  SendResult,
  WebhookMessage,
} from '@/server/ports/webhook-gateway.port'
import type { NewDelivery } from '@/server/ports/webhook.repository.port'
import type { Webhook } from '@/domain/webhooks/webhook.types'
import type { SessionUser } from '@/domain/auth/user.types'
import { partial } from '../../support/partial'
import { createHmac } from 'node:crypto'
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createWebhookUseCases } from '@/server/use-cases/admin/manage-webhooks.use-case'
import { createAuditWithWebhooks } from '@/server/webhooks/audit-with-webhooks'
import { isPrivateAddress } from '@/server/webhooks/private-network'
import { createWebhookClient } from '@/server/webhooks/webhook-client'
import { createWebhookDispatcher } from '@/server/webhooks/webhook-dispatcher'
import {
  createFakeAudit,
  createFakeTransaction,
  createFakeWebhooks,
} from '../../support/fakes'

const luis = partial<SessionUser>({
  id: 'luis',
  name: 'Luis',
  email: 'luis@x.com',
  role: 'ADMIN',
})
const bia = partial<SessionUser>({
  id: 'bia',
  name: 'Bia',
  email: 'bia@x.com',
  role: 'ADMIN',
})
const input = {
  name: 'n8n',
  url: 'https://exemplo.com/chave-secreta',
  scope: 'TODOS',
  allEvents: true,
  actions: [],
  isActive: true,
}
const hook = (id: string, change: Partial<Webhook> = {}): Partial<Webhook> => ({
  id,
  url: 'https://x.com',
  secret: 's',
  actions: [],
  personId: null,
  isActive: true,
  ...change,
})

describe('cadastro', () => {
  let webhooks: ReturnType<typeof createFakeWebhooks>
  let audit: ReturnType<typeof createFakeAudit>
  let useCases: ReturnType<typeof createWebhookUseCases>
  beforeEach(() => {
    webhooks = createFakeWebhooks()
    audit = createFakeAudit()
    useCases = createWebhookUseCases({
      webhooks,
      transaction: createFakeTransaction({ webhooks, audit }),
      dispatcher: {
        deliverAll: async () => {},
        deliverNow: async (id) => partial<DeliveryResult>({ error: id }),
      },
    })
  })

  it('cria com chave própria e não põe o endereço na auditoria', async () => {
    await useCases.createWebhook(input, luis)
    await useCases.createWebhook(input, luis)
    expect(webhooks.items[0]).toMatchObject({
      personId: null,
      actions: [],
      secret: expect.stringMatching(/^whsec_[0-9a-f]{64}$/),
    })
    expect(webhooks.items[0].secret).not.toBe(webhooks.items[1].secret)
    expect(JSON.stringify(audit.records)).not.toContain('chave-secreta')
  })

  it('o pessoal continua de quem criou quando outro administrador edita', async () => {
    await useCases.createWebhook({ ...input, scope: 'EU' }, luis)
    const { secret } = webhooks.items[0]
    await useCases.updateWebhook(
      'webhook-1',
      { ...input, name: 'Novo', scope: 'EU' },
      bia,
    )
    expect(webhooks.items[0]).toMatchObject({
      name: 'Novo',
      personId: 'luis',
      secret,
    })
  })

  it('não aceita chave nem dono vindos do navegador', async () => {
    await useCases.createWebhook(
      { ...input, secret: 'fraca', personId: 'bia' },
      luis,
    )
    expect(webhooks.items[0].secret).not.toBe('fraca')
    expect(webhooks.items[0].personId).toBeNull()
  })

  it('responde 404 para o que não existe e para envio de outro webhook', async () => {
    await useCases.createWebhook(input, luis)
    const { id } = await webhooks.createDelivery(
      partial<NewDelivery>({ webhookId: 'webhook-1' }),
    )
    await expect(
      useCases.updateWebhook('x', input, luis),
    ).rejects.toMatchObject({ status: 404 })
    await expect(useCases.deleteWebhook('x', luis)).rejects.toMatchObject({
      status: 404,
    })
    await expect(useCases.testWebhook('x', luis)).rejects.toMatchObject({
      status: 404,
    })
    await expect(
      useCases.resendWebhookDelivery('outro', id),
    ).rejects.toMatchObject({ status: 404 })
    await expect(
      useCases.resendWebhookDelivery('webhook-1', id),
    ).resolves.toEqual({ error: id })
  })
})

it('a auditoria põe na fila só os webhooks interessados e continua gravando o registro', async () => {
  const webhooks = createFakeWebhooks([
    hook('todos'),
    hook('luis', { personId: 'luis' }),
    hook('bia', { personId: 'bia' }),
  ])
  const base = createFakeAudit()
  const queued: string[] = []
  const audit = createAuditWithWebhooks({
    audit: base,
    webhooks,
    onQueued: (id) => void queued.push(id),
  })
  await audit.record({
    actor: luis,
    action: 'PEDIDO_STATUS',
    target: 'IT-1',
    ownerId: 'ana',
    data: { codigo: 'IT-1' },
  })
  expect(webhooks.deliveries.map(({ webhookId }) => webhookId)).toEqual([
    'todos',
    'luis',
  ])
  expect(queued).toEqual(['envio-1', 'envio-2'])
  expect(base.records).toEqual([
    { actor: luis, action: 'PEDIDO_STATUS', target: 'IT-1' },
  ])
})

describe('envio', () => {
  const deliver = async (results: SendResult[], change?: Partial<Webhook>) => {
    const webhooks = createFakeWebhooks([hook('a', change)])
    await webhooks.createDelivery(
      partial<NewDelivery>({ webhookId: 'a', event: 'e', payload: {} }),
    )
    const send = vi.fn(async () => results.shift()!)
    await createWebhookDispatcher({
      webhooks,
      client: { send },
      delays: [0, 1, 1],
    }).deliverAll(['envio-1'])
    return { send, delivery: webhooks.deliveries[0] }
  }
  const OK = { statusCode: 200, error: '' }
  const ERROR = { statusCode: 500, error: 'O endereço respondeu 500' }

  it('para na primeira que dá certo', async () => {
    const { send, delivery } = await deliver([ERROR, OK, OK])
    expect(send).toHaveBeenCalledTimes(2)
    expect(delivery).toMatchObject({
      status: 'ENTREGUE',
      attempts: 2,
      error: '',
    })
  })
  it('desiste depois de três', async () => {
    expect((await deliver([ERROR, ERROR, ERROR])).delivery).toMatchObject({
      status: 'FALHOU',
      attempts: 3,
      statusCode: 500,
    })
  })
  it('não envia se foi desligado nesse meio tempo', async () => {
    const { send, delivery } = await deliver([OK], { isActive: false })
    expect(send).not.toHaveBeenCalled()
    expect(delivery.status).toBe('FALHOU')
  })
})

describe('cliente', () => {
  let server: Server
  let url: string
  let requests: { url?: string; headers: IncomingHttpHeaders; body: string }[]
  beforeEach(async () => {
    requests = []
    server = createServer(async (request, response) => {
      requests.push({
        url: request.url,
        headers: request.headers,
        body: Buffer.concat(await Array.fromAsync(request)).toString(),
      })
      if (request.url === '/desvio')
        response.writeHead(302, { Location: '/outro' }).end()
      else response.writeHead(200).end('ok')
    })
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  afterEach(() => void server.close())
  const delivery = partial<WebhookMessage>({
    id: 'd1',
    event: 'pedido.criado',
    payload: { alvo: 'Sala São José' },
  })
  const open = createWebhookClient({ allowPrivateNetwork: true })
  const closed = createWebhookClient({ allowPrivateNetwork: false })

  it('envia o corpo assinado', async () => {
    expect(await open.send({ url, secret: 's' }, delivery)).toEqual({
      statusCode: 200,
      error: '',
    })
    const [{ headers, body }] = requests
    expect(JSON.parse(body)).toEqual({ id: 'd1', alvo: 'Sala São José' })
    const expected = createHmac('sha256', 's')
      .update(`${headers['x-spaceflow-timestamp']}.${body}`)
      .digest('hex')
    expect(headers).toMatchObject({
      'x-spaceflow-signature': `sha256=${expected}`,
      'x-spaceflow-event': 'pedido.criado',
      'x-spaceflow-delivery': 'd1',
    })
  })

  it('não segue redirecionamento', async () => {
    expect(
      await open.send({ url: `${url}/desvio`, secret: 's' }, delivery),
    ).toEqual({
      statusCode: 302,
      error: 'O endereço respondeu 302',
    })
    expect(requests).toHaveLength(1)
  })

  it('bloqueia a rede interna, por IP e por nome', async () => {
    const { port } = new URL(url)
    for (const host of [
      '127.0.0.1',
      'localhost',
      '2130706433',
      '[::ffff:127.0.0.1]',
    ]) {
      expect(
        await closed.send(
          { url: `http://${host}:${port}`, secret: 's' },
          delivery,
        ),
      ).toEqual({
        statusCode: null,
        error: 'Endereço da rede interna bloqueado',
      })
    }
    expect(requests).toHaveLength(0)
  })

  it('explica quando ninguém responde', async () => {
    server.close()
    expect(await open.send({ url, secret: 's' }, delivery)).toEqual({
      statusCode: null,
      error: 'Ninguém respondeu nesse endereço',
    })
  })
})

it.each([
  ['10.1.2.3', true],
  ['172.20.0.1', true],
  ['192.168.0.10', true],
  ['169.254.169.254', true],
  ['::1', true],
  ['fd00::1', true],
  ['8.8.8.8', false],
  ['172.32.0.1', false],
  ['2606:4700::1111', false],
])('rede interna: %s', (address, expected) =>
  expect(isPrivateAddress(address)).toBe(expected),
)
