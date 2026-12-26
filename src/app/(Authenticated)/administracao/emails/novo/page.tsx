import { NewTemplate } from '../_components/new-template'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function NewEmailTemplatePage() {
  await requirePageAdmin()

  return (
    <PageLayout
      parents={[
        { label: 'Templates de e-mail', href: '/administracao/emails' },
      ]}
      title="Novo template"
      description="Escolha quando ele sai, depois monte o e-mail com blocos."
    >
      <NewTemplate forms={await container.forms.listDefinitions()} />
    </PageLayout>
  )
}
