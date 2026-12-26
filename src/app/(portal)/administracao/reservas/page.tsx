import { PageLayout } from '@/components/layout/page-layout'
import { ManagedForms } from '@/components/admin/managed-forms'
import { EmptyState } from '@/components/reservations/empty-state'
import { ReservationList } from '@/components/reservations/reservation-list'
import { isAdmin } from '@/domain/auth/permissions'
import { requirePageReviewer } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function ManagedReservationsPage() {
  const user = await requirePageReviewer()
  const [reservations, forms] = await Promise.all([
    container.listManagedReservations(user),
    container.forms.listDefinitions(),
  ])
  const managedForms = forms.filter(({ id }) => user.formIds.includes(id))
  const hasForms = isAdmin(user) || managedForms.length > 0

  return (
    <PageLayout
      title="Reservas"
      description={
        isAdmin(user)
          ? 'Todos os pedidos de espaços e itens.'
          : 'Pedidos dos formulários que você administra.'
      }
    >
      {!isAdmin(user) && <ManagedForms forms={managedForms} />}
      {reservations.length > 0 ? (
        <ReservationList reservations={reservations} canReview />
      ) : (
        <EmptyState
          title={
            hasForms
              ? 'Nenhum pedido por aqui'
              : 'Nenhum formulário ligado ao seu acesso'
          }
          description={
            hasForms
              ? 'Quando alguém fizer uma solicitação, ela aparece aqui.'
              : 'Um administrador escolhe quais formulários você cuida em Administração > Permissões.'
          }
        />
      )}
    </PageLayout>
  )
}
