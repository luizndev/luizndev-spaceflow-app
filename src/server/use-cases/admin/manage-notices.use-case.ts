import type { Person } from '@/domain/auth/user.types'
import type {
  NoticeRecord,
  NoticeRepository,
} from '@/server/ports/notice.repository.port'
import type { Transaction } from '@/server/ports/repositories.port'
import { z } from 'zod'
import { type NoticeInput, noticeSchema } from '@/domain/notices/notice.schema'
import { getToday } from '@/domain/reservations/reservation-dates'
import { AppError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'

const boardSchema = z.object({ isActive: z.boolean() })
const CAMPUS_OFFSET = '-03:00'

function getPublishedAt(publishOn: string, current?: Date) {
  if (current && publishOn === getToday(current)) return current
  if (!publishOn || publishOn === getToday()) return new Date()
  return new Date(`${publishOn}T00:00:00${CAMPUS_OFFSET}`)
}

const toRecord = (
  { publishOn, expiresOn, ...notice }: NoticeInput,
  current?: NoticeRecord,
): NoticeRecord => ({
  ...notice,
  publishedAt: getPublishedAt(publishOn, current?.publishedAt),
  expiresAt: expiresOn
    ? new Date(`${expiresOn}T23:59:59${CAMPUS_OFFSET}`)
    : null,
})

export function createNoticeUseCases({
  transaction,
}: {
  transaction: Transaction
}) {
  async function findNotice(notices: NoticeRepository, id: string) {
    const notice = await notices.findById(id)
    if (!notice) throw new AppError(404, 'Aviso não encontrado')
    return notice
  }

  return {
    async createNotice(input: unknown, admin: Person) {
      const notice = parseInput(noticeSchema, input)
      await transaction(async ({ notices, audit }) => {
        await notices.create(toRecord(notice))
        await audit.record({
          actor: admin,
          action: 'AVISO_CRIADO',
          target: notice.title,
        })
      })
    },

    async updateNotice(id: string, input: unknown, admin: Person) {
      const notice = parseInput(noticeSchema, input)
      await transaction(async ({ notices, audit }) => {
        const current = await findNotice(notices, id)
        await notices.update(id, toRecord(notice, current))
        const details =
          current.isActive === notice.isActive
            ? ''
            : notice.isActive
              ? 'Ativado'
              : 'Desativado'
        await audit.record({
          actor: admin,
          action: 'AVISO_ALTERADO',
          target: notice.title,
          details,
        })
      })
    },

    async deleteNotice(id: string, admin: Person) {
      await transaction(async ({ notices, audit }) => {
        const { title } = await findNotice(notices, id)
        await notices.delete(id)
        await audit.record({
          actor: admin,
          action: 'AVISO_EXCLUIDO',
          target: title,
        })
      })
    },

    async setBoardActive(input: unknown, admin: Person) {
      const { isActive } = parseInput(boardSchema, input)
      await transaction(async ({ notices, audit }) => {
        await notices.setBoardActive(isActive)
        await audit.record({
          actor: admin,
          action: 'MURAL_ALTERADO',
          target: 'Mural de avisos',
          details: isActive ? 'Ligado' : 'Desligado',
        })
      })
    },
  }
}
