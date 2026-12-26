import type { Reservation } from '@/types/reservation.types'

export type PdfGenerator = (
  reservations: Reservation[],
  options: { author: string },
) => Promise<Uint8Array<ArrayBuffer>>
