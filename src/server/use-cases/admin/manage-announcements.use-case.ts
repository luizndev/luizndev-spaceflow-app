import type { Person } from '@/domain/auth/user.types'
import type { AnnouncementSchedule } from '@/domain/notices/notice.types'
import type { AnnouncementRepository } from '@/server/ports/announcement.repository.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import type { StoredFile } from '@/server/ports/stored-file.port'
import { getMediaError } from '@/domain/notices/announcement-media'
import {
  findConflicts,
  getReplacement,
} from '@/domain/notices/announcement-period'
import {
  announcementSchema,
  AUDIENCES,
  type ConflictChoice,
} from '@/domain/notices/notice.schema'
import { AppError, ValidationError } from '@/server/errors/app-error'
import { detectFileType } from '@/server/files/file-type'
import { formatPeriod } from '@/lib/format'
import { parseInput } from '@/server/validation/parse-input'

async function readMedia(file: File | null): Promise<StoredFile | undefined> {
  if (!file) return undefined
  const content = new Uint8Array(await file.arrayBuffer())
  const contentType = detectFileType(content)
  const error = getMediaError({ contentType, size: content.byteLength })
  if (error || !contentType)
    throw new ValidationError({ media: error ?? 'Arquivo inválido' })
  return { content, contentType }
}

interface Dependencies {
  transaction: Transaction
  today: () => string
}

export function createAnnouncementUseCases({
  transaction,
  today,
}: Dependencies) {
  async function findAnnouncement(
    announcements: AnnouncementRepository,
    id: string,
  ) {
    const announcement = await announcements.findById(id)
    if (!announcement) throw new AppError(404, 'Comunicado não encontrado')
    return announcement
  }

  async function solveConflicts(
    { announcements, audit }: Repositories,
    announcement: AnnouncementSchedule & { title: string },
    onConflict: ConflictChoice,
    admin: Person,
  ) {
    const conflicts = findConflicts(
      announcement,
      await announcements.listAll(),
      today(),
    )
    if (conflicts.length === 0 || onConflict === 'MANTER') return
    if (onConflict !== 'SUBSTITUIR') {
      throw new ValidationError({
        onConflict: `Já existe um comunicado nesse período: ${conflicts.map(({ title }) => title).join(', ')}`,
      })
    }
    for (const conflict of conflicts) {
      await announcements.update(
        conflict.id,
        getReplacement(conflict, announcement, today()),
      )
      await audit.record({
        actor: admin,
        action: 'COMUNICADO_ALTERADO',
        target: conflict.title,
        details: `Substituído por: ${announcement.title}`,
      })
    }
  }

  const describe = (announcement: AnnouncementSchedule) =>
    `Para: ${AUDIENCES[announcement.audience]}. ${formatPeriod(announcement)}`

  return {
    async createAnnouncement(input: unknown, file: File | null, admin: Person) {
      const {
        removeMedia: _removeMedia,
        showAgain: _showAgain,
        onConflict,
        ...announcement
      } = parseInput(announcementSchema, input)
      const media = await readMedia(file)
      await transaction(async (repositories) => {
        const { announcements, audit } = repositories
        await solveConflicts(repositories, announcement, onConflict, admin)
        await announcements.create({ ...announcement, media })
        await audit.record({
          actor: admin,
          action: 'COMUNICADO_CRIADO',
          target: announcement.title,
          details: describe(announcement),
        })
      })
    },

    async updateAnnouncement(
      id: string,
      input: unknown,
      file: File | null,
      admin: Person,
    ) {
      const { removeMedia, showAgain, onConflict, ...announcement } =
        parseInput(announcementSchema, input)
      const media = (await readMedia(file)) ?? (removeMedia ? null : undefined)
      await transaction(async (repositories) => {
        const { announcements, audit } = repositories
        await findAnnouncement(announcements, id)
        await solveConflicts(
          repositories,
          { ...announcement, id },
          onConflict,
          admin,
        )
        await announcements.update(id, { ...announcement, media })
        if (showAgain) await announcements.clearViews(id)
        const details = `${describe(announcement)}. ${announcement.isActive ? 'Ativo' : 'Desativado'}${showAgain ? '. Mostrar de novo' : ''}`
        await audit.record({
          actor: admin,
          action: 'COMUNICADO_ALTERADO',
          target: announcement.title,
          details,
        })
      })
    },

    async deleteAnnouncement(id: string, admin: Person) {
      await transaction(async ({ announcements, audit }) => {
        const { title } = await findAnnouncement(announcements, id)
        await announcements.delete(id)
        await audit.record({
          actor: admin,
          action: 'COMUNICADO_EXCLUIDO',
          target: title,
        })
      })
    },
  }
}
