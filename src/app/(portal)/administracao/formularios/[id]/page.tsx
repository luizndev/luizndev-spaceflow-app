import { notFound } from 'next/navigation'
import { FormEditor } from '@/components/admin/form-editor/form-editor'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

interface EditFormPageProps {
  params: Promise<{ id: string }>
}

export default async function EditFormPage({ params }: EditFormPageProps) {
  await requirePageAdmin()
  const form = await container.forms.findById((await params).id)
  if (!form) notFound()

  return (
    <PageLayout
      parents={[{ label: 'Formulários', href: '/administracao/formularios' }]}
      title="Editar formulário"
      breadcrumb={form.nome}
      description="As mudanças valem para os próximos pedidos. Os antigos continuam como foram feitos."
    >
      <FormEditor reservationForm={form} />
    </PageLayout>
  )
}
