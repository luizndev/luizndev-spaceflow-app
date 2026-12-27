'use server'

import { idempotencyKeySchema } from '@/schemas/reservation.schema'
import { container } from '@/server/container'
import { runUserAction } from '@/server/http/run-action'
import { parseInput, readId } from '@/server/validation/parse-input'

export async function createReservationAction(
  formId: string,
  input: Record<string, unknown>,
  idempotencyKey: string | null,
) {
  return runUserAction(async (user) =>
    container.createReservation(
      readId(formId),
      input,
      user,
      parseInput(idempotencyKeySchema, idempotencyKey),
    ),
  )
}
