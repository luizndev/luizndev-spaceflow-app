import { AppLink } from '@/components/ui/app-link'
import { Download } from 'lucide-react'
import { PageLayout } from '@/components/layout/page-layout'
import { DeleteAccount } from '@/components/privacy/delete-account'
import { Button } from '@/components/ui/button'
import { ROLE_LABELS } from '@/domain/auth/permissions'
import { requirePageUser } from '@/server/auth/session'
import { PERSONAL_DATA_URL } from '@/services/profile.service'

const CARD =
  'flex flex-col items-start gap-4 rounded-xl border bg-card p-5 sm:p-6'

export default async function PersonalDataPage() {
  const { name, email, jobTitle, role } = await requirePageUser()
  const items = [
    ['Nome', name],
    ['E-mail', email],
    ['Cargo', jobTitle || 'Não informado'],
    ['Papel no SpaceFlow', ROLE_LABELS[role]],
  ]

  return (
    <PageLayout
      title="Privacidade e meus dados"
      breadcrumb="Meus dados"
      description="O que o SpaceFlow guarda sobre você e o que dá para fazer com isso."
    >
      <div className="grid max-w-4xl gap-4">
        <section aria-label="Dados da conta" className={CARD}>
          <h2 className="font-semibold">Sua conta</h2>
          <dl className="grid w-full gap-4 text-sm sm:grid-cols-2">
            {items.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">
            Vêm da sua conta Microsoft e são atualizados a cada login. Para
            corrigir, peça a mudança na organização.
          </p>
        </section>
        <section aria-label="Baixar os dados" className={CARD}>
          <div>
            <h2 className="font-semibold">Baixar meus dados</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Um arquivo com sua conta, sua foto, seus pedidos e o registro do
              que você fez aqui.
            </p>
          </div>
          <Button asChild variant="outline">
            <a href={PERSONAL_DATA_URL} download>
              <Download /> Baixar meus dados
            </a>
          </Button>
        </section>
        <section aria-label="Excluir a conta" className={CARD}>
          <div>
            <h2 className="font-semibold">Excluir minha conta</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Os registros de segurança continuam, mas sem seu nome e e-mail. Se
              entrar de novo, uma conta nova é criada.
            </p>
          </div>
          <DeleteAccount />
        </section>
        <AppLink
          href="/privacidade"
          className="self-start text-sm font-medium underline underline-offset-4"
        >
          Ler a política de privacidade
        </AppLink>
      </div>
    </PageLayout>
  )
}
