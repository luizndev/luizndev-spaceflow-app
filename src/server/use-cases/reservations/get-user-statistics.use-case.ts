import type { FormRepository } from '@/server/ports/form.repository.port'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import { buildStatistics } from '@/modules/reservations/reservation-statistics'

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listByUser'>
  forms: Pick<FormRepository, 'listDefinitions'>
  today: () => string
}

export function createGetUserStatistics({
  reservations,
  forms,
  today,
}: Dependencies) {
  return async (userId: string) => {
    const [items, allForms] = await Promise.all([
      reservations.listByUser(userId),
      forms.listDefinitions(),
    ])
    return buildStatistics(
      items,
      today(),
      allForms.map(({ id, name, isActive, definition }) => ({
        id,
        name,
        isActive,
        color: definition.color,
      })),
    )
  }
}
