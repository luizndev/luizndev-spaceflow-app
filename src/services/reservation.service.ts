import { changeReservationStatusAction } from '@/actions/reservations/change-reservation-status.action'
import { createReservationAction } from '@/actions/reservations/create-reservation.action'
import { listBusyRoomsAction } from '@/actions/reservations/list-busy-rooms.action'
import type { ReservationStatus } from '@/constants/reservation-status.constants'
import type { FormValues } from '@/modules/forms/form-answers'
import { getPdfPath } from '@/modules/reservations/reservation-export'
import { callAction } from './call-action'
import { getFile } from './http-client'

export const createReservation = (
  formId: string,
  values: FormValues,
  idempotencyKey: string,
) => callAction(createReservationAction(formId, values, idempotencyKey))

export const fetchBusyRooms = (formId: string, date: string) =>
  callAction(listBusyRoomsAction(formId, date))

export const changeReservationStatus = (
  token: string,
  status: ReservationStatus,
) => callAction(changeReservationStatusAction(token, status))

export const fetchReservationsPdf = (tokens: string[]) =>
  getFile(getPdfPath(tokens))
