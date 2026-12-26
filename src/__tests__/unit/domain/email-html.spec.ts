import { fillEmailHtml, findBlockedTags } from '@/modules/emails/email-html'
import { createStarterTemplate } from '@/modules/emails/starter-templates'
import { emailTemplateSchema } from '@/schemas/email-template.schema'
import { findTextChange } from '@/utils/text-change'

const fill = (html: string, options = {}) =>
  fillEmailHtml({
    html,
    preheader: '',
    values: { firstName: '<b>Ana</b>', summary: 'um\ndois' },
    answers: [{ label: 'Software', value: '<i>Office</i>' }],
    getImageUrl: (photo) => `[${photo}]`,
    ...options,
  })
const getMessages = (
  html: string,
  trigger: 'user.login' | 'reservation.created' = 'user.login',
) =>
  emailTemplateSchema
    .safeParse({ ...createStarterTemplate(trigger), html })
    .error?.issues.map(({ message }) => message) ?? []

it('preenche os dados com o texto escapado e mantém o HTML de quem escreveu', () => {
  const html = fill('<p style="color:red">Oi, {{firstName}}! {{summary}}</p>')
  expect(html).toContain(
    '<p style="color:red">Oi, &lt;b&gt;Ana&lt;/b&gt;! um<br />dois</p>',
  )
  expect(html).toMatch(/^<!DOCTYPE html>/)
})

it('monta a tabela de respostas onde a chave estiver', () => {
  const html = fill('<div>{{answersTable}}</div>')
  expect(html).toContain('Software</td>')
  expect(html).toContain('&lt;i&gt;Office&lt;/i&gt;</td>')
})

it('troca só o endereço das imagens do SpaceFlow', () => {
  const html = fill(
    '<img src="/api/fotos/abc"><img src="https://eu.com/api/fotos/abc"><td background="/ambientes/sala.jpg"><img src="https://eu.com/logo.gif">',
    { appUrl: 'https://eu.com' },
  )
  expect(html.match(/\[enviada:abc\]/g)).toHaveLength(2)
  expect(html).toContain('background="[sala]"')
  expect(html).toContain('src="https://eu.com/logo.gif"')
  expect(fill('<img src="https://outro.com/api/fotos/abc">')).toContain(
    'src="https://outro.com/api/fotos/abc"',
  )
})

it('põe a prévia escondida no começo do corpo, sem repetir o documento', () => {
  const html = fill('<html><body class="a"><p>Oi</p></body></html>', {
    preheader: 'Olá & bem-vinda, {{firstName}}',
  })
  expect(html).toMatch(/<body class="a"><div style="display:none/)
  expect(html).toContain('Olá &amp; bem-vinda, &lt;b&gt;Ana')
  expect(html.match(/<html/g)).toHaveLength(1)
})

it('recusa dado de outro gatilho, HTML vazio e partes que os leitores bloqueiam', () => {
  expect(getMessages('<p>{{firstName}}</p>')).toEqual([])
  expect(getMessages('<p>{{code}} {{answersTable}}</p>')).toEqual([
    'HTML: o dado {{code}} não existe em "Novo login"',
    'HTML: o dado {{answersTable}} não existe em "Novo login"',
  ])
  expect(getMessages('{{answersTable}}', 'reservation.created')).toEqual([])
  expect(getMessages('  ')).toEqual(['Escreva o HTML do e-mail'])
  expect(getMessages('<SCRIPT>a()</SCRIPT>')[0]).toContain('<script>')
  expect(findBlockedTags('<iframe></iframe><iframe></iframe>')).toEqual([
    'iframe',
  ])
})

it('acha só o trecho que mudou no texto', () => {
  expect(findTextChange('abc', 'abc')).toBeNull()
  expect(findTextChange('<p>a</p>', '<p>ab</p>')).toEqual({
    from: 4,
    to: 4,
    insert: 'b',
  })
  expect(findTextChange('aa', 'a')).toEqual({ from: 1, to: 2, insert: '' })
})
