import { postJson } from './http-client'

export const markAsSeen = (id: string) =>
  postJson(`/api/comunicados/${id}/visto`)
