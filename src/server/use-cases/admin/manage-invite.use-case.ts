import type { Person } from '@/types/user.types'
import type { Transaction } from '@/server/ports/repositories.port'
import { inviteSchema } from '@/schemas/invite.schema'
import { parseInput } from '@/server/validation/parse-input'

export function createInviteUseCases({
  transaction,
}: {
  transaction: Transaction
}) {
  return {
    async saveInvite(input: unknown, admin: Person) {
      const invite = parseInput(inviteSchema, input)
      await transaction(async ({ calendarEvents, audit }) => {
        const current = await calendarEvents.getTemplate()
        await calendarEvents.saveTemplate(invite)
        const changes = [
          current.isActive !== invite.isActive &&
            (invite.isActive ? 'Ligado' : 'Desligado'),
          current.title !== invite.title && 'Mudou o título',
          current.description !== invite.description && 'Mudou a descrição',
        ]
        await audit.record({
          actor: admin,
          action: 'CONVITE_ALTERADO',
          target: 'Convite da agenda',
          details: changes.filter(Boolean).join('. '),
        })
      })
    },
  }
}
