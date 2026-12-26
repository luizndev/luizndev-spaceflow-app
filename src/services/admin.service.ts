import type { UserAccess } from '@/domain/auth/user.types'
import type { ReservationForm } from '@/domain/forms/form-definition'
import type {
  AnnouncementInput,
  NoticeInput,
} from '@/domain/notices/notice.schema'
import type { WebhookInput } from '@/domain/webhooks/webhook.schema'
import type { WebhookDelivery } from '@/domain/webhooks/webhook.types'
import { getJson, sendDataAndFile, sendJson } from './http-client'

const ADMIN = '/api/administracao'
type SavedId = string | null | undefined

export type DeliveryHistoryItem = Omit<
  WebhookDelivery,
  'createdAt' | 'sentAt'
> & {
  createdAt: string
  sentAt: string | null
}

export interface WebhookSendResult {
  statusCode: number | null
  error: string
}

const save = (path: string, id: SavedId, data: object) =>
  sendJson(id ? 'PUT' : 'POST', `${ADMIN}/${path}${id ? `/${id}` : ''}`, data)

export const saveNotice = (id: SavedId, notice: NoticeInput) =>
  save('avisos', id, notice)
export const deleteNotice = (id: string) =>
  sendJson('DELETE', `${ADMIN}/avisos/${id}`)
export const setBoardActive = (isActive: boolean) =>
  sendJson('PUT', `${ADMIN}/mural`, { isActive })

export const saveAnnouncement = (
  id: SavedId,
  announcement: AnnouncementInput,
  image: File | null = null,
) =>
  sendDataAndFile(
    id ? 'PUT' : 'POST',
    `${ADMIN}/comunicados${id ? `/${id}` : ''}`,
    announcement,
    image,
  )
export const deleteAnnouncement = (id: string) =>
  sendJson('DELETE', `${ADMIN}/comunicados/${id}`)

export const saveForm = (id: SavedId, form: ReservationForm) =>
  save('formularios', id, form)
export const saveUserAccess = (id: string, access: UserAccess) =>
  save('usuarios', id, access)

export const saveWebhook = (id: SavedId, webhook: WebhookInput) =>
  save('webhooks', id, webhook)
export const deleteWebhook = (id: string) =>
  sendJson('DELETE', `${ADMIN}/webhooks/${id}`)
export const testWebhook = (id: string) =>
  sendJson<WebhookSendResult>('POST', `${ADMIN}/webhooks/${id}/teste`)
export const fetchDeliveries = async (id: string) =>
  (
    await getJson<{ entregas: DeliveryHistoryItem[] }>(
      `${ADMIN}/webhooks/${id}/entregas`,
    )
  ).entregas
export const resendDelivery = (id: string, deliveryId: string) =>
  sendJson<WebhookSendResult>(
    'POST',
    `${ADMIN}/webhooks/${id}/entregas/${deliveryId}`,
  )

export const fetchUploadedPhotos = async () =>
  (await getJson<{ fotos: string[] }>(`${ADMIN}/fotos`)).fotos
export const uploadPhoto = async (file: File) =>
  (await sendDataAndFile<{ foto: string }>('POST', `${ADMIN}/fotos`, {}, file))
    .foto
