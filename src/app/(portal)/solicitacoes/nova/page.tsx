import { PageLayout } from '@/components/layout/page-layout'
import { FormGallery } from '@/components/reservations/form-gallery'
import { FormSearch } from '@/components/reservations/form-search'
import { requirePageUser } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function NewReservationPage() {
  await requirePageUser()
  const forms = await container.forms.listActive()

  return (
    <PageLayout
      parents={[{ label: 'Solicitações', href: '/solicitacoes' }]}
      title="Nova solicitação"
      description="Escolha o que você precisa reservar."
      actions={<FormSearch />}
    >
      <FormGallery forms={forms} />
    </PageLayout>
  )
}
