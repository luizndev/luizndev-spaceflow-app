import type { Reservation } from '@/domain/reservations/reservation.types'

export type PdfGenerator = (
  reservations: Reservation[],
  options: { author: string },
) => Promise<Uint8Array<ArrayBuffer>>
