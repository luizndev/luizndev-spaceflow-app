import { createPersonalDataUseCases } from '@/server/use-cases/privacy/manage-personal-data.use-case'
import type { CacheTopic } from '@/server/ports/cache.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import { after } from 'next/server'
import { getToday } from '@/modules/reservations/reservation-dates'
import {
  withCachedReads,
  withWriteTracking,
} from '@/server/cache/cached-repositories'
import { getCache } from '@/server/cache/redis'
import { env } from '@/server/config/env'
import { type DatabaseClient, getPrisma } from '@/server/database/prisma'
import { mailer } from '@/server/email/mailer'
import { createMicrosoftClient } from '@/server/microsoft/microsoft-client'
import { createReservationsPdf } from '@/server/pdf/reservations-pdf'
import { createMicrosoftCalendar } from '@/server/microsoft/microsoft-calendar'
import { createAnnouncementRepository } from '@/server/repositories/announcement.repository'
import { createAuditRepository } from '@/server/repositories/audit.repository'
import { createCalendarEventRepository } from '@/server/repositories/calendar-event.repository'
import { createEmailTemplateRepository } from '@/server/repositories/email-template.repository'
import { createFormRepository } from '@/server/repositories/form.repository'
import { createNoticeRepository } from '@/server/repositories/notice.repository'
import { createPhotoRepository } from '@/server/repositories/photo.repository'
import { createReservationRepository } from '@/server/repositories/reservation.repository'
import { createShiftRepository } from '@/server/repositories/shift.repository'
import { createUserRepository } from '@/server/repositories/user.repository'
import { createWebhookRepository } from '@/server/repositories/webhook.repository'
import { createAnnouncementUseCases } from '@/server/use-cases/admin/manage-announcements.use-case'
import { createEmailTemplateUseCases } from '@/server/use-cases/admin/manage-email-templates.use-case'
import { createFormUseCases } from '@/server/use-cases/admin/manage-forms.use-case'
import { createInviteUseCases } from '@/server/use-cases/admin/manage-invite.use-case'
import { createNoticeUseCases } from '@/server/use-cases/admin/manage-notices.use-case'
import { createPhotoUseCases } from '@/server/use-cases/admin/manage-photos.use-case'
import { createShiftUseCases } from '@/server/use-cases/admin/manage-shifts.use-case'
import { createUserUseCases } from '@/server/use-cases/admin/manage-users.use-case'
import { createWebhookUseCases } from '@/server/use-cases/admin/manage-webhooks.use-case'
import { createReadAnnouncements } from '@/server/use-cases/announcements/read-announcements.use-case'
import { createSendTriggeredEmails } from '@/server/use-cases/emails/send-triggered-emails.use-case'
import type { NotifyByEmail } from '@/server/ports/email-notifier.port'
import { createLoginWithMicrosoft } from '@/server/use-cases/auth/login-with-microsoft.use-case'
import { createCreateReservation } from '@/server/use-cases/reservations/create-reservation.use-case'
import { createCalendarSync } from '@/server/use-cases/calendar/sync-calendar.use-case'
import { createExportReservations } from '@/server/use-cases/reservations/export-reservations.use-case'
import { createFindOpenForm } from '@/server/use-cases/reservations/find-open-form.use-case'
import { createGetManagementOverview } from '@/server/use-cases/reservations/get-management-overview.use-case'
import { createGetUserStatistics } from '@/server/use-cases/reservations/get-user-statistics.use-case'
import { createListBusyRooms } from '@/server/use-cases/reservations/list-busy-rooms.use-case'
import { createReviewUseCases } from '@/server/use-cases/reservations/review-reservations.use-case'
import { createAuditWithWebhooks } from '@/server/webhooks/audit-with-webhooks'
import { createWebhookClient } from '@/server/webhooks/webhook-client'
import { createWebhookDispatcher } from '@/server/webhooks/webhook-dispatcher'

function createRepositories(
  prisma: DatabaseClient,
  onQueued: (deliveryId: string) => void,
): Repositories {
  const webhooks = createWebhookRepository(prisma)
  return {
    users: createUserRepository(prisma),
    reservations: createReservationRepository(prisma),
    forms: createFormRepository(prisma),
    notices: createNoticeRepository(prisma),
    shifts: createShiftRepository(prisma),
    calendarEvents: createCalendarEventRepository(prisma),
    announcements: createAnnouncementRepository(prisma),
    emailTemplates: createEmailTemplateRepository(prisma),
    photos: createPhotoRepository(prisma),
    webhooks,
    audit: createAuditWithWebhooks({
      audit: createAuditRepository(prisma),
      webhooks,
      onQueued,
    }),
  }
}

function createContainer() {
  const prisma = getPrisma()
  const dispatcher = createWebhookDispatcher({
    webhooks: createWebhookRepository(prisma),
    client: createWebhookClient({
      allowPrivateNetwork: env.allowPrivateWebhooks,
    }),
  })
  const deliverLater = (ids: string[]) => {
    if (ids.length > 0) after(() => dispatcher.deliverAll(ids))
  }
  const cache = getCache()
  const repositories = withCachedReads(
    createRepositories(prisma, (id) => deliverLater([id])),
    cache,
  )
  const transaction: Transaction = async (work) => {
    const queued: string[] = []
    const changed = new Set<CacheTopic>()
    const result = await prisma.$transaction((client) =>
      work(
        withWriteTracking(
          createRepositories(client, (id) => queued.push(id)),
          (topic) => changed.add(topic),
        ),
      ),
    )
    await cache.forget([...changed])
    deliverLater(queued)
    return result
  }
  const microsoft = createMicrosoftClient({
    ...env.microsoft,
    redirectUri: `${env.appUrl}/api/auth/microsoft/callback`,
  })
  const calendar = createMicrosoftCalendar({
    ...env.microsoft,
    ...env.calendar,
  })
  const calendarSync = createCalendarSync({
    ...repositories,
    calendar,
    appUrl: env.appUrl,
  })
  const sendTriggeredEmails = createSendTriggeredEmails({
    ...repositories,
    mailer,
    appUrl: env.appUrl,
  })
  const notifyByEmail: NotifyByEmail = (event) =>
    after(() => sendTriggeredEmails(event))
  const dependencies = {
    ...repositories,
    findOpenForm: createFindOpenForm(repositories),
    transaction,
    dispatcher,
    mailer,
    notifyByEmail,
    appUrl: env.appUrl,
    microsoft,
    calendar,
    syncLater: (token: string) => after(() => calendarSync.syncCalendar(token)),
    cancelInvitesLater: (externalIds: string[]) => {
      if (externalIds.length > 0)
        after(() => calendarSync.cancelInvites(externalIds))
    },
    today: getToday,
  }

  return {
    ...repositories,
    microsoft,
    loginWithMicrosoft: createLoginWithMicrosoft({
      ...dependencies,
      adminEmails: env.adminEmails,
      loginDomains: env.loginDomains,
    }),
    getUserStatistics: createGetUserStatistics(dependencies),
    getManagementOverview: createGetManagementOverview(dependencies),
    exportReservations: createExportReservations({
      ...dependencies,
      createPdf: createReservationsPdf,
    }),
    findOpenForm: dependencies.findOpenForm,
    listBusyRooms: createListBusyRooms(dependencies),
    createReservation: createCreateReservation({
      ...dependencies,
      copyEmails: env.reservationCopyEmails,
    }),
    ...createPersonalDataUseCases({
      ...dependencies,
      auditRetentionInDays: env.privacy.auditRetentionInDays,
    }),
    ...createReviewUseCases(dependencies),
    ...createReadAnnouncements(dependencies),
    ...createAnnouncementUseCases(dependencies),
    ...createEmailTemplateUseCases(dependencies),
    ...createFormUseCases(dependencies),
    ...createNoticeUseCases(dependencies),
    ...createPhotoUseCases(dependencies),
    ...createShiftUseCases(dependencies),
    ...createInviteUseCases(dependencies),
    ...calendarSync,
    ...createUserUseCases(dependencies),
    ...createWebhookUseCases(dependencies),
  }
}

export type Container = ReturnType<typeof createContainer>

let instance: Container | undefined

export const container = new Proxy({} as Container, {
  get: (_, name) => Reflect.get((instance ??= createContainer()), name),
})
