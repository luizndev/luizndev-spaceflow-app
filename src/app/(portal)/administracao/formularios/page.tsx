import { Plus } from 'lucide-react'
import { FormTable } from '@/components/admin/form-table'
import { PageLayout } from '@/components/layout/page-layout'
import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function FormsPage() {
  await requirePageAdmin()

  return (
    <PageLayout
      title="Formulários"
      description="Cada tipo de reserva, com os campos e as regras dele."
      actions={
        <Button asChild>
          <AppLink href="/administracao/formularios/novo">
            <Plus /> Novo formulário
          </AppLink>
        </Button>
      }
    >
      <FormTable forms={await container.forms.listAll()} />
    </PageLayout>
  )
}
