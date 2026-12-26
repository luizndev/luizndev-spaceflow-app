import type {
  FieldRole,
  FormColor,
  FormLock,
} from '@/constants/form-options.constants'
import type { ShiftSlot } from '@/schemas/shift.schema'
import type { StatusLabel } from '@/constants/reservation-status.constants'

export interface Answer {
  id: string
  label: string
  value: string
  role?: FieldRole
  shift?: ShiftSlot
}

export interface FormReference {
  id: string
  name: string
  color: FormColor
}

export interface FormSummary extends FormReference {
  isActive: boolean
}

export interface ManagedForm extends FormSummary {
  spaces: number
}

export interface Requester {
  name: string
  email: string
}

export interface Reservation {
  token: string
  status: StatusLabel
  date: string
  room: string
  answers: Answer[]
  requestedAt: string
  form: FormReference
  photo: string
  hasFile: boolean
  requester?: Requester
}

export interface RoomBooking {
  room: string
  answers: Answer[]
}

export interface BusyRoom {
  room: string
  shift: ShiftSlot | null
}

export interface RoomRequest {
  room: string
  shift?: ShiftSlot | null
  lock: FormLock
}

export interface TimeRange {
  start: number
  end: number
  label: string
}

export interface ScheduledReservation {
  reservation: Reservation
  range: TimeRange
}

export interface PlacedReservation extends ScheduledReservation {
  lane: number
}

export interface CampusClock {
  today: string
  minutes: number
}

export interface DayGroup {
  date: string
  reservations: Reservation[]
}
