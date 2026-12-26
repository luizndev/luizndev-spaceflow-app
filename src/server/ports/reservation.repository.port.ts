import type { Person } from '@/domain/auth/user.types'
import type { FormDefinition } from '@/domain/forms/form-definition'
import type { ReservationStatus } from '@/domain/reservations/reservation-status.constants'
import type {
  Answer,
  Reservation,
  RoomBooking,
} from '@/domain/reservations/reservation.types'
import type { NamedFile } from './stored-file.port'

export type FormScope = string[] | null

export interface NewReservation {
  token: string
  data: string
  ambiente: string
  respostas: Answer[]
  formId: string
  userId: string
  labSlot: string | null
  idempotencyKey: string | null
  roteiro?: NamedFile
}

export interface OwnedReservation extends Reservation {
  userId: string
}

export interface ReservationForReview {
  token: string
  status: ReservationStatus
  data: string
  ambiente: string
  respostas: Answer[]
  formId: string
  form: { nome: string; definicao: FormDefinition }
  user: Person
}

export interface SchedulePeriod {
  from: string
  to?: string
  take?: number
}

export interface StatusChange {
  from: ReservationStatus
  to: ReservationStatus
  labSlot: string | null
}

export interface ReservationScript extends NamedFile {
  reservation: { userId: string; formId: string }
}

export interface ReservationRepository {
  takeNumber(prefix: string): Promise<number>
  create(reservation: NewReservation): Promise<unknown>
  listByUser(userId: string): Promise<Reservation[]>
  listByForms(formIds: FormScope): Promise<Reservation[]>
  listSchedule(
    formIds: FormScope,
    period: SchedulePeriod,
  ): Promise<Reservation[]>
  countAwaiting(formIds: FormScope, from: string): Promise<number>
  listByTokens(tokens: string[]): Promise<OwnedReservation[]>
  findTokenByKey(
    userId: string,
    idempotencyKey: string,
  ): Promise<string | undefined>
  listBusyRooms(formId: string, data: string): Promise<RoomBooking[]>
  findForReview(token: string): Promise<ReservationForReview | null>
  changeStatus(token: string, change: StatusChange): Promise<boolean>
  findScript(token: string): Promise<ReservationScript | null>
}
