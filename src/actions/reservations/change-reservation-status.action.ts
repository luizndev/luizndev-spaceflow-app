'use server'

import type { ReservationStatus } from '@/constants/reservation-status.constants'
import { container } from '@/server/container'
import { runUserAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function changeReservationStatusAction(
  token: string,
  status: ReservationStatus,
) {
  return runUserAction(async (user) =>
    container.changeReservationStatus(readId(token), { status }, user),
  )
}
