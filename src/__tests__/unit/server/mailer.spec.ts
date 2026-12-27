import { mailer } from '@/server/email/mailer'

const { send } = vi.hoisted(() => ({ send: vi.fn() }))
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))

const message = { to: 'ana@empresa.com.br', subject: 'Oi', html: '<p>Olá</p>' }

beforeEach(() =>
  send.mockReset().mockResolvedValue({ data: { id: '1' }, error: null }),
)
afterEach(() => vi.unstubAllEnvs())

it('envia pelo Resend com o remetente configurado e sem cópia vazia', async () => {
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  vi.stubEnv('EMAIL_FROM', 'Portal <portal@exemplo.com>')
  await mailer.send({ ...message, cc: [] })
  expect(send).toHaveBeenCalledWith(
    { from: 'Portal <portal@exemplo.com>', ...message, text: 'Olá' },
    { idempotencyKey: undefined },
  )
})

it('leva as imagens dentro do e-mail e a chave que evita envio repetido', async () => {
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  expect(mailer.isConfigured).toBe(true)
  await mailer.send({
    ...message,
    images: [
      { id: 'foto1', content: new Uint8Array([1]), contentType: 'image/png' },
    ],
    idempotencyKey: 'envio-1',
  })
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      attachments: [
        {
          filename: 'foto1.png',
          content: Buffer.from([1]),
          contentType: 'image/png',
          contentId: 'foto1',
        },
      ],
    }),
    { idempotencyKey: 'envio-1' },
  )
})

it('transforma em erro a recusa que o Resend devolve sem lançar', async () => {
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  send.mockResolvedValue({
    data: null,
    error: { message: 'domínio não verificado' },
  })
  await expect(mailer.send(message)).rejects.toThrow('domínio não verificado')
})

it('sem a chave, mostra no terminal em desenvolvimento e falha em produção', async () => {
  vi.stubEnv('RESEND_API_KEY', '')
  const info = vi.spyOn(console, 'info').mockImplementation(() => {})
  await mailer.send(message)
  expect(info).toHaveBeenCalledOnce()
  expect(send).not.toHaveBeenCalled()
  vi.stubEnv('NODE_ENV', 'production')
  await expect(mailer.send(message)).rejects.toThrow('RESEND_API_KEY')
})
