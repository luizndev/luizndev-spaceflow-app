import type { ReservationForm } from '@/domain/forms/form-definition'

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
