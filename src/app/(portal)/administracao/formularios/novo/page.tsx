import { FormEditor } from '@/components/admin/form-editor/form-editor'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'

export default async function NewFormPage() {
  await requirePageAdmin()

  return (
    <PageLayout
      parents={[{ label: 'Formulários', href: '/administracao/formularios' }]}
      title="Novo formulário"
      description="Nasce desativado: ligue quando estiver pronto."
    >
      <FormEditor />
    </PageLayout>
  )
}
