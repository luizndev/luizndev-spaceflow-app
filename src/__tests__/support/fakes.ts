import type { ReservationForm } from '@/schemas/form-definition.schema'
import type { ReservationStatus } from '@/constants/reservation-status.constants'
import type { Reservation } from '@/types/reservation.types'
import type { Webhook, WebhookDelivery } from '@/types/webhook.types'
import { ConflictError } from '@/server/errors/app-error'
import type {
  AuditRecord,
  AuditRepository,
} from '@/server/ports/audit.repository.port'
import type {
  FormListItem,
  FormRepository,
} from '@/server/ports/form.repository.port'
import type { EmailTemplate } from '@/schemas/email-template.schema'
import type { EmailEvent } from '@/server/ports/email-notifier.port'
import type { EmailTemplateRepository } from '@/server/ports/email-template.repository.port'
import type { EmailMessage, Mailer } from '@/server/ports/mailer.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import type {
  NewReservation,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import type {
  UserAccount,
  UserDetails,
  UserRepository,
} from '@/server/ports/user.repository.port'
import type { ShiftRepository } from '@/server/ports/shift.repository.port'
import type { Calendar, CalendarInvite } from '@/server/ports/calendar.port'
import type { CalendarEventRepository } from '@/server/ports/calendar-event.repository.port'
import type { WebhookRepository } from '@/server/ports/webhook.repository.port'
import { DEFAULT_INVITE } from '@/constants/invite.constants'
import { seedForms } from './forms'
import { partial } from './partial'
import { defaultShifts } from './shifts'

const createFake =
  <Port>() =>
  <State extends object>(state: State, methods: Partial<Port>) =>
    ({ ...state, ...methods }) as State & Port

function assignById<T extends { id: string }>(
  items: T[],
  id: string,
  data: object,
) {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new Error(`Não existe ${id}`)
  return Object.assign(item, data)
}

type FakeUser = UserAccount & { formIds?: string[]; photo?: unknown }

export function createFakeUsers(initial: Partial<FakeUser>[] = []) {
  const users = initial as FakeUser[]
  const find = (matches: (user: FakeUser) => boolean) =>
    users.find(matches) ?? null

  return createFake<UserRepository>()(
    { users },
    {
      findByEmail: async (email) => find((user) => user.email === email),
      findById: async (id) =>
        find((user) => user.id === id) as UserDetails | null,
      findByMicrosoftId: async (id) => find((user) => user.microsoftId === id),
      create: async (data) => {
        const user: FakeUser = {
          id: `user-${users.length + 1}`,
          role: 'PROFESSOR',
          ...data,
        }
        users.push(user)
        return user
      },
      update: async (id, data) => assignById(users, id, data),
      listEditors: async (formId) =>
        users.filter(
          ({ role, formIds }) => role === 'EDITOR' && formIds?.includes(formId),
        ),
      setAccess: async (id, access) => assignById(users, id, access),
    },
  )
}

export function createFakeForms(items: ReservationForm[] = seedForms()) {
  return createFake<FormRepository>()(
    { items },
    {
      listAll: async () => items as FormListItem[],
      listDefinitions: async () => items,
      findById: async (id) => items.find((form) => form.id === id) ?? null,
      countByIds: async (ids) =>
        items.filter(({ id }) => ids.includes(id)).length,
      create: async (form) => {
        if (items.some(({ id }) => id === form.id))
          throw new ConflictError('Já existe um formulário com esse endereço')
        items.push(form)
      },
      update: async (id, form) => assignById(items, id, form),
    },
  )
}

export function createFakeShifts(items = defaultShifts()) {
  return createFake<ShiftRepository>()(
    { items },
    {
      listActive: async () => items.filter(({ isActive }) => isActive),
      listAll: async () => structuredClone(items),
      create: async (shift) =>
        void items.push({ id: `turno-${items.length + 1}`, ...shift }),
      update: async (id, shift) => assignById(items, id, shift),
      delete: async (id) =>
        void items.splice(
          items.findIndex((item) => item.id === id),
          1,
        ),
    },
  )
}

export function createFakeReservations(
  forms: FormRepository = createFakeForms(),
) {
  const items: (NewReservation & { status: ReservationStatus })[] = []
  const counters: Record<string, number> = {}
  const rejectTakenSlot = (labSlot: string | null) => {
    if (labSlot && items.some((item) => item.labSlot === labSlot))
      throw new ConflictError('Espaço já possui uma solicitação')
  }

  return createFake<ReservationRepository>()(
    { items },
    {
      takeNumber: async (prefix) =>
        (counters[prefix] = (counters[prefix] ?? 0) + 1),
      create: async (data) => {
        rejectTakenSlot(data.labSlot)
        if (
          data.idempotencyKey &&
          items.some(
            (item) =>
              item.userId === data.userId &&
              item.idempotencyKey === data.idempotencyKey,
          )
        ) {
          throw new ConflictError('Envio repetido')
        }
        items.push({ status: 'AGUARDANDO_CONFIRMACAO', ...data })
      },
      listBusyRooms: async (formId, date) =>
        items.filter(
          (item) =>
            item.formId === formId &&
            item.date === date &&
            item.status !== 'NEGADO',
        ),
      findTokenByKey: async (userId, key) =>
        items.find(
          (item) => item.userId === userId && item.idempotencyKey === key,
        )?.token,
      listByForms: async (formIds) =>
        items
          .filter(({ formId }) => !formIds || formIds.includes(formId))
          .map(({ token, date }) => partial<Reservation>({ token, date })),
      findForReview: async (token) => {
        const item = items.find((reservation) => reservation.token === token)
        const form = item && (await forms.findById(item.formId))
        if (!item || !form) return null
        return {
          ...item,
          form,
          user: {
            id: item.userId,
            name: 'Ana Souza',
            email: 'ana@empresa.com.br',
          },
        }
      },
      changeStatus: async (token, { from, to, labSlot }) => {
        const item = items.find(
          (reservation) =>
            reservation.token === token && reservation.status === from,
        )
        if (item && item.labSlot !== labSlot) rejectTakenSlot(labSlot)
        if (item) Object.assign(item, { status: to, labSlot })
        return Boolean(item)
      },
    },
  )
}

export function createFakeAudit() {
  const records: AuditRecord[] = []
  return createFake<AuditRepository>()(
    { records },
    { record: async (entry) => void records.push(entry) },
  )
}

export function createFakeWebhooks(initial: Partial<Webhook>[] = []) {
  const items = initial as Webhook[]
  const deliveries: (WebhookDelivery & { webhookId: string })[] = []

  return createFake<WebhookRepository>()(
    { items, deliveries },
    {
      listActive: async () => items.filter(({ isActive }) => isActive),
      findById: async (id) => items.find((item) => item.id === id) ?? null,
      create: async (data) =>
        void items.push({
          id: `webhook-${items.length + 1}`,
          createdAt: new Date(),
          ...data,
        }),
      update: async (id, data) => assignById(items, id, data),
      delete: async (id) =>
        void items.splice(
          items.findIndex((item) => item.id === id),
          1,
        ),
      createDelivery: async (data) => {
        const delivery = {
          id: `envio-${deliveries.length + 1}`,
          status: 'PENDENTE' as const,
          attempts: 0,
          statusCode: null,
          error: '',
          createdAt: new Date(),
          sentAt: null,
          ...data,
        }
        deliveries.push(delivery)
        return delivery
      },
      findDelivery: async (id) => {
        const delivery = deliveries.find((item) => item.id === id)
        const webhook = items.find((item) => item.id === delivery?.webhookId)
        return delivery && webhook ? { ...delivery, webhook } : null
      },
      updateDelivery: async (id, data) => assignById(deliveries, id, data),
      listDeliveries: async (webhookId) =>
        deliveries.filter((item) => item.webhookId === webhookId),
      deleteDeliveriesBefore: async () => {},
    },
  )
}

export function createFakeNotifier() {
  const events: EmailEvent[] = []
  return {
    events,
    notifyByEmail: (event: EmailEvent) => void events.push(event),
  }
}

export function createFakeEmailTemplates(initial: EmailTemplate[] = []) {
  const items = initial.map((template, index) => ({
    id: `email-${index + 1}`,
    sentCount: 0,
    lastSentAt: null as Date | null,
    lastError: '',
    updatedAt: new Date(),
    ...template,
  }))
  return createFake<EmailTemplateRepository>()(
    { items },
    {
      listActive: async (trigger) =>
        items.filter((item) => item.trigger === trigger && item.isActive),
      findById: async (id) => items.find((item) => item.id === id) ?? null,
      create: async (template) => {
        const id = `email-${items.length + 1}`
        items.push({
          id,
          sentCount: 0,
          lastSentAt: null,
          lastError: '',
          updatedAt: new Date(),
          ...template,
        })
        return { id }
      },
      update: async (id, template) => assignById(items, id, template),
      delete: async (id) =>
        void items.splice(
          items.findIndex((item) => item.id === id),
          1,
        ),
      markSent: async (id) => {
        const item = items.find((candidate) => candidate.id === id)
        if (item) item.sentCount += 1
      },
      markFailed: async (id, lastError) => assignById(items, id, { lastError }),
    },
  )
}

export function createFakeMailer() {
  const sent: EmailMessage[] = []
  return createFake<Mailer>()(
    { sent, isConfigured: true },
    { send: async (message) => void sent.push(message) },
  )
}

export const createFakeTransaction =
  (repositories: Partial<Repositories>): Transaction =>
  (work) =>
    work(repositories as Repositories)

interface FakeCalendarEvent {
  id: string
  token: string
  status: string
  externalId: string | null
  error: string
}

export function createFakeCalendarEvents() {
  const events: FakeCalendarEvent[] = []
  const template = { isActive: true, ...DEFAULT_INVITE }
  const find = (token: string) => events.find((event) => event.token === token)
  let created = 0

  return createFake<CalendarEventRepository>()(
    { events, template },
    {
      getTemplate: async () => ({ ...template }),
      saveTemplate: async (next) => Object.assign(template, next),
      queue: async (token) => {
        const event = find(token)
        if (event) return Object.assign(event, { status: 'PENDENTE' })
        created += 1
        return events.push({
          id: `convite-${created}`,
          token,
          status: 'PENDENTE',
          externalId: null,
          error: '',
        })
      },
      requeue: async (token) => {
        const event = find(token)
        if (event) event.status = 'PENDENTE'
        return Boolean(event)
      },
      findByToken: async (token) => structuredClone(find(token) ?? null),
      markCreated: async (id, externalId) => {
        const event = events.find((item) => item.id === id)
        if (event) Object.assign(event, { status: 'CRIADO', externalId })
        return Boolean(event)
      },
      markFailed: async (id, error) =>
        assignById(events, id, { status: 'FALHOU', error }),
      remove: async (id) =>
        void events.splice(
          events.findIndex((event) => event.id === id),
          1,
        ),
    },
  )
}

export function createFakeCalendar() {
  const invites: (CalendarInvite & { key: string })[] = []
  const cancelled: string[] = []
  return createFake<Calendar>()(
    { invites, cancelled, isConfigured: true },
    {
      create: async (invite, key) => {
        invites.push({ ...invite, key })
        return `evento-${invites.length}`
      },
      cancel: async (id) => void cancelled.push(id),
    },
  )
}
