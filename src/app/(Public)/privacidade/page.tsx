import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Brand } from '@/components/layout/brand'
import { Footer } from '@/components/layout/footer'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { AppLink } from '@/components/ui/app-link'
import { env } from '@/server/config/env'

export const metadata: Metadata = {
  title: 'Política de privacidade | SpaceFlow',
}
export const dynamic = 'force-dynamic'

const UPDATED_AT = '26 de dezembro de 2026'

interface SectionProps {
  id?: string
  title: string
  children: ReactNode
}

const Section = ({ id, title, children }: SectionProps) => (
  <section id={id} className="scroll-mt-8">
    <h2 className="text-xl font-semibold tracking-[-0.02em]">{title}</h2>
    <div className="mt-3 flex flex-col gap-3">{children}</div>
  </section>
)

const Items = ({ items }: { items: [title: string, text: string][] }) => (
  <ul className="flex flex-col gap-3">
    {items.map(([title, text]) => (
      <li key={title}>
        <strong className="font-semibold text-foreground">{title}.</strong>{' '}
        {text}
      </li>
    ))}
  </ul>
)

export default function PrivacyPage() {
  const { controllerName, officerName, contactEmail, auditRetentionInDays } =
    env.privacy
  const hasAnalytics = Boolean(env.analyticsId)
  const controller =
    controllerName || 'a organização que administra este SpaceFlow'

  const collected: [string, string][] = [
    [
      'Conta Microsoft',
      'nome, e-mail, cargo, foto de perfil e o identificador da conta. Não recebemos sua senha.',
    ],
    [
      'Pedidos',
      'data, espaço ou item, respostas do formulário e o arquivo que você anexar.',
    ],
    [
      'Uso do sistema',
      'último acesso e registro das ações feitas, como entrar, pedir uma reserva ou mudar um status.',
    ],
    [
      'Conexão',
      'o endereço IP, usado por até um minuto para limitar o excesso de requisições.',
    ],
  ]
  const purposes: [string, string][] = [
    [
      'Fazer e administrar reservas',
      'identificar quem pede, avisar sobre o pedido e organizar os espaços. Base legal: legítimo interesse da organização (art. 7º, IX).',
    ],
    [
      'Segurança e auditoria',
      'saber quem fez cada mudança e impedir abuso. Base legal: legítimo interesse e cumprimento de obrigação legal de guardar registros de acesso (art. 7º, II e IX, e art. 15 do Marco Civil da Internet).',
    ],
    ...(hasAnalytics
      ? ([
          [
            'Medir o uso',
            'saber quais telas são mais usadas. Só acontece com o seu consentimento (art. 7º, I), que você pode retirar quando quiser.',
          ],
        ] as [string, string][])
      : []),
  ]
  const recipients: [string, string][] = [
    [
      'Equipe autorizada',
      'administradores e editores veem os pedidos dos formulários de que cuidam.',
    ],
    [
      'Microsoft',
      'confirma sua identidade no login e guarda o convite das reservas confirmadas na agenda de quem pediu e de quem cuida do formulário.',
    ],
    ['Resend', 'entrega os e-mails sobre os seus pedidos e a sua conta.'],
    [
      'Sistemas ligados por webhook',
      'se a administração configurar, recebem avisos com nome, e-mail e dados do pedido.',
    ],
    ...(hasAnalytics
      ? ([
          ['Google', 'processa a medição de uso, somente se você aceitar.'],
        ] as [string, string][])
      : []),
  ]
  const cookies: [string, string][] = [
    ['portal_session', 'mantém você conectado por até 24 horas. Essencial.'],
    [
      'portal_login',
      'protege o login com a Microsoft por até 10 minutos. Essencial.',
    ],
    [
      'sidebar_state',
      'lembra se o menu lateral está aberto, por 7 dias. Essencial.',
    ],
    ...(hasAnalytics
      ? ([
          [
            'spaceflow_consentimento',
            'guarda sua escolha sobre a medição, por 180 dias. Essencial.',
          ],
          [
            '_ga e _ga_*',
            'do Google Analytics, por até 2 anos. Só são criados se você aceitar.',
          ],
        ] as [string, string][])
      : []),
  ]

  return (
    <div className="flex min-h-svh flex-col gap-3 p-3">
      <main className="flex-1 rounded-xl border bg-background p-6 md:p-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            <AppLink href="/login" aria-label="Ir para o SpaceFlow">
              <Brand />
            </AppLink>
            <ThemeToggle />
          </div>
          <h1 className="mt-12 text-4xl leading-[1.08] tracking-[-0.035em]">
            Política de privacidade
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Atualizada em {UPDATED_AT}
          </p>

          <div className="mt-10 flex flex-col gap-10 text-[0.9375rem] leading-relaxed text-muted-foreground">
            <Section title="Quem cuida dos seus dados">
              <p>
                O controlador é {controller}, que decide como os dados são
                usados. Esta política segue a Lei Geral de Proteção de Dados
                (Lei 13.709/2018).
              </p>
              <p>
                {officerName &&
                  `Encarregado pelos dados pessoais: ${officerName}. `}
                {contactEmail ? (
                  <>
                    Fale com a gente em{' '}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="font-medium text-foreground underline"
                    >
                      {contactEmail}
                    </a>
                    .
                  </>
                ) : (
                  'Para falar sobre seus dados, procure a administração do SpaceFlow na sua organização.'
                )}
              </p>
            </Section>
            <Section title="O que guardamos">
              <Items items={collected} />
              <p>
                Não pedimos dados sensíveis, como saúde ou religião. Evite
                escrevê-los nos campos livres e nos anexos.
              </p>
            </Section>
            <Section title="Para que usamos">
              <Items items={purposes} />
              <p>
                Não vendemos dados, não fazemos publicidade e nenhuma decisão é
                tomada só por um computador.
              </p>
            </Section>
            <Section title="Quem recebe">
              <Items items={recipients} />
              <p>
                Alguns desses fornecedores processam dados fora do Brasil. A
                transferência segue as regras dos artigos 33 a 36 da LGPD.
              </p>
            </Section>
            <Section title="Por quanto tempo">
              <Items
                items={[
                  [
                    'Conta e pedidos',
                    'enquanto a conta existir. Você pode excluir quando quiser.',
                  ],
                  [
                    'Registros de auditoria',
                    `${auditRetentionInDays} dias. Depois disso são apagados.`,
                  ],
                  ['Envios de webhook', '30 dias no nosso histórico.'],
                  [
                    'Convites da agenda',
                    'os futuros são cancelados se você excluir a conta. Os que já passaram seguem as regras do Microsoft 365 da organização.',
                  ],
                ]}
              />
            </Section>
            <Section id="cookies" title="Cookies">
              <Items items={cookies} />
              <p>O tema claro ou escuro fica guardado só no seu navegador.</p>
            </Section>
            <Section id="direitos" title="Seus direitos">
              <p>
                Você pode confirmar se tratamos seus dados, acessar, corrigir,
                levar para outro serviço, pedir anonimização ou exclusão, saber
                com quem foram compartilhados, se opor ao uso e retirar o
                consentimento.
              </p>
              <p>
                Em{' '}
                <Link
                  href="/meus-dados"
                  className="font-medium text-foreground underline"
                >
                  Meus dados
                </Link>
                , depois de entrar, dá para baixar tudo e excluir a conta na
                hora. Os outros pedidos são feitos pelo contato acima. Se a
                resposta não resolver, você pode reclamar na Autoridade Nacional
                de Proteção de Dados, a{' '}
                <a
                  href="https://www.gov.br/anpd"
                  className="font-medium text-foreground underline"
                  rel="noreferrer"
                >
                  ANPD
                </a>
                .
              </p>
            </Section>
            <Section title="Segurança">
              <p>
                Usamos login pela Microsoft, permissões por papel, limite de
                requisições, registro de auditoria e proteção contra scripts de
                terceiros. Se houver um incidente com risco para você,
                avisaremos você e a ANPD.
              </p>
            </Section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
