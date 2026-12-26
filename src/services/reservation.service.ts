import type { FormValues } from '@/domain/forms/form-answers'
import type {
  ReservationStatus,
  StatusLabel,
} from '@/domain/reservations/reservation-status.constants'
import type { BusyRoom } from '@/domain/reservations/reservation.types'
import { getPdfPath } from '@/domain/reservations/reservation-export'
import { getFile, getJson, sendDataAndFile, sendJson } from './http-client'

export function createReservation(
  formId: string,
  values: FormValues,
  idempotencyKey: string,
) {
  const file = Object.values(values).find((value) => value instanceof File)
  const data = Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== file),
  )
  return sendDataAndFile<{ token: string }>(
    'POST',
    `/api/reservas/${formId}`,
    data,
    file,
    { 'Idempotency-Key': idempotencyKey },
  )
}

export async function fetchBusyRooms(formId: string, data: string) {
  return (
    await getJson<{ ocupados: BusyRoom[] }>(
      `/api/reservas/${formId}/ocupados`,
      { data },
    )
  ).ocupados
}

export const changeReservationStatus = (
  token: string,
  status: ReservationStatus,
) =>
  sendJson<{ status: StatusLabel }>('PATCH', `/api/pedidos/${token}`, {
    status,
  })

export const fetchReservationsPdf = (tokens: string[]) =>
  getFile(getPdfPath(tokens))
