import type { SessionUser } from '@/domain/auth/user.types'
import type { PdfGenerator } from '@/server/ports/pdf-generator.port'
import type {
  OwnedReservation,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import { canManageForm } from '@/domain/auth/permissions'
import {
  getPdfName,
  MAX_EXPORTED,
} from '@/domain/reservations/reservation-export'
import { AppError } from '@/server/errors/app-error'

type Reader = Pick<SessionUser, 'id' | 'name' | 'role' | 'formIds'>

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listByTokens'>
  createPdf: PdfGenerator
  today: () => string
}

export function createExportReservations({
  reservations,
  createPdf,
  today,
}: Dependencies) {
  return async function exportReservations(requested: string[], user: Reader) {
    const tokens = [...new Set(requested)]
    if (tokens.length === 0)
      throw new AppError(400, 'Escolha pelo menos um pedido')
    if (tokens.length > MAX_EXPORTED)
      throw new AppError(400, `Escolha até ${MAX_EXPORTED} pedidos por vez`)

    const found = new Map(
      (await reservations.listByTokens(tokens)).map((item) => [
        item.token,
        item,
      ]),
    )
    const canRead = (item: OwnedReservation) =>
      item.userId === user.id || canManageForm(user, item.form.id)
    const items = tokens
      .map((token) => found.get(token))
      .filter((item) => item !== undefined)
    if (items.length !== tokens.length || !items.every(canRead))
      throw new AppError(404, 'Pedido não encontrado')

    return {
      content: await createPdf(items, { author: user.name }),
      fileName: getPdfName(tokens, today()),
    }
  }
}
