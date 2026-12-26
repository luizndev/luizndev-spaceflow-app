import { PageLayout } from '@/components/layout/page-layout'
import { EmptyState } from '@/components/reservations/empty-state'
import { NewReservationButton } from '@/components/reservations/new-reservation-button'
import { ReservationList } from '@/components/reservations/reservation-list'
import { requirePageUser } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function MyReservationsPage() {
  const user = await requirePageUser()
  const reservations = await container.reservations.listByUser(user.id)

  return (
    <PageLayout
      title="Solicitações"
      description="Acompanhe seus pedidos de espaços e itens."
      actions={<NewReservationButton />}
    >
      {reservations.length > 0 ? (
        <ReservationList reservations={reservations} />
      ) : (
        <EmptyState
          title="Nenhuma solicitação encontrada."
          description="Reserve o primeiro espaço ou item."
        >
          <NewReservationButton />
        </EmptyState>
      )}
    </PageLayout>
  )
}
