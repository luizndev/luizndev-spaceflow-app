import type {
  FieldRole,
  FormColor,
  FormLock,
} from '@/constants/form-options.constants'
import type { ShiftSlot } from '@/schemas/shift.schema'
import type { StatusLabel } from '@/constants/reservation-status.constants'

export interface Answer {
  id: string
  rotulo: string
  valor: string
  papel?: FieldRole
  turno?: ShiftSlot
}

export interface FormReference {
  id: string
  nome: string
  cor: FormColor
}

export interface FormSummary extends FormReference {
  ativo: boolean
}

export interface ManagedForm extends FormSummary {
  espacos: number
}

export interface Requester {
  name: string
  email: string
}

export interface Reservation {
  token: string
  status: StatusLabel
  data: string
  ambiente: string
  respostas: Answer[]
  solicitadaEm: string
  form: FormReference
  hasFile: boolean
  professor?: Requester
}

export interface RoomBooking {
  ambiente: string
  respostas: Answer[]
}

export interface BusyRoom {
  ambiente: string
  turno: ShiftSlot | null
}

export interface RoomRequest {
  ambiente: string
  turno?: ShiftSlot | null
  bloqueio: FormLock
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
  data: string
  reservations: Reservation[]
}
