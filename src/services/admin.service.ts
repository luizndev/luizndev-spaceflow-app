import { deleteAnnouncementAction } from '@/actions/announcements/delete-announcement.action'
import { resendInviteAction } from '@/actions/calendar/resend-invite.action'
import { saveInviteAction } from '@/actions/calendar/save-invite.action'
import { saveFormAction } from '@/actions/forms/save-form.action'
import { deleteNoticeAction } from '@/actions/notices/delete-notice.action'
import { saveNoticeAction } from '@/actions/notices/save-notice.action'
import { setBoardActiveAction } from '@/actions/notices/set-board-active.action'
import { listPhotosAction } from '@/actions/photos/list-photos.action'
import { uploadPhotoAction } from '@/actions/photos/upload-photo.action'
import { deleteShiftAction } from '@/actions/shifts/delete-shift.action'
import { saveShiftAction } from '@/actions/shifts/save-shift.action'
import { saveUserAccessAction } from '@/actions/users/save-user-access.action'
import { deleteWebhookAction } from '@/actions/webhooks/delete-webhook.action'
import { listDeliveriesAction } from '@/actions/webhooks/list-deliveries.action'
import { resendDeliveryAction } from '@/actions/webhooks/resend-delivery.action'
import { saveWebhookAction } from '@/actions/webhooks/save-webhook.action'
import { testWebhookAction } from '@/actions/webhooks/test-webhook.action'
import type { ReservationForm } from '@/schemas/form-definition.schema'
import type { InviteTemplate } from '@/schemas/invite.schema'
import type { AnnouncementInput, NoticeInput } from '@/schemas/notice.schema'
import type { ShiftInput } from '@/schemas/shift.schema'
import type { WebhookInput } from '@/schemas/webhook.schema'
import type { UserAccess } from '@/types/user.types'
import { callAction } from './call-action'
import { sendDataAndFile } from './http-client'

type SavedId = string | null | undefined

export const saveNotice = (id: SavedId, notice: NoticeInput) =>
  callAction(saveNoticeAction(id ?? null, notice))
export const deleteNotice = (id: string) => callAction(deleteNoticeAction(id))
export const setBoardActive = (isActive: boolean) =>
  callAction(setBoardActiveAction(isActive))

export const saveAnnouncement = (
  id: SavedId,
  announcement: AnnouncementInput,
  image: File | null = null,
) =>
  sendDataAndFile(
    id ? 'PUT' : 'POST',
    `/api/administracao/comunicados${id ? `/${id}` : ''}`,
    announcement,
    image,
  )
export const deleteAnnouncement = (id: string) =>
  callAction(deleteAnnouncementAction(id))

export const saveForm = (id: SavedId, form: ReservationForm) =>
  callAction(saveFormAction(id ?? null, form))
export const saveUserAccess = (id: string, access: UserAccess) =>
  callAction(saveUserAccessAction(id, access))

export const saveShift = (id: SavedId, shift: ShiftInput) =>
  callAction(saveShiftAction(id ?? null, shift))
export const deleteShift = (id: string) => callAction(deleteShiftAction(id))

export const saveInvite = (invite: InviteTemplate) =>
  callAction(saveInviteAction(invite))
export const resendInvite = (token: string) =>
  callAction(resendInviteAction(token))

export const saveWebhook = (id: SavedId, webhook: WebhookInput) =>
  callAction(saveWebhookAction(id ?? null, webhook))
export const deleteWebhook = (id: string) => callAction(deleteWebhookAction(id))
export const testWebhook = (id: string) => callAction(testWebhookAction(id))
export const fetchDeliveries = (id: string) =>
  callAction(listDeliveriesAction(id))
export const resendDelivery = (id: string, deliveryId: string) =>
  callAction(resendDeliveryAction(id, deliveryId))

export const fetchUploadedPhotos = () => callAction(listPhotosAction())
export const uploadPhoto = (file: File) => callAction(uploadPhotoAction(file))
