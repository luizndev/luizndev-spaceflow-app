import type { ReservationForm } from '@/schemas/form-definition.schema'

export interface FormListItem extends ReservationForm {
  _count: { reservations: number }
}

export interface FormRepository {
  listActive(): Promise<ReservationForm[]>
  listDefinitions(): Promise<ReservationForm[]>
  listAll(): Promise<FormListItem[]>
  findById(id: string): Promise<ReservationForm | null>
  countByIds(ids: string[]): Promise<number>
  create(form: ReservationForm): Promise<unknown>
  update(id: string, form: Omit<ReservationForm, 'id'>): Promise<unknown>
}
