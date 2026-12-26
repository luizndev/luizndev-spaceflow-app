import { isAdmin } from '@/domain/auth/permissions'
import type { SessionUser } from '@/domain/auth/user.types'
import { ConflictError } from '@/server/errors/app-error'
import type { AuditRepository } from '@/server/ports/audit.repository.port'
import type { Transaction } from '@/server/ports/repositories.port'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import type { UserRepository } from '@/server/ports/user.repository.port'

const DAY_IN_MS = 24 * 60 * 60 * 1000
export const DELETED_ACCOUNT = 'Conta excluída'

interface Dependencies {
  users: Pick<UserRepository, 'findById' | 'findPhoto'>
  reservations: Pick<ReservationRepository, 'listByUser'>
  audit: Pick<AuditRepository, 'listByActor' | 'deleteBefore'>
  transaction: Transaction
  auditRetentionInDays: number
}

export function createPersonalDataUseCases({
  users,
  reservations,
  audit,
  transaction,
  auditRetentionInDays,
}: Dependencies) {
  return {
    async exportPersonalData(
      { id }: Pick<SessionUser, 'id'>,
      now = new Date(),
    ) {
      const [account, photo, orders, activity] = await Promise.all([
        users.findById(id),
        users.findPhoto(id),
        reservations.listByUser(id),
        audit.listByActor(id),
      ])
      return {
        geradoEm: now.toISOString(),
        conta: account && {
          id: account.id,
          nome: account.name,
          primeiroNome: account.givenName,
          email: account.email,
          cargo: account.jobTitle,
          papel: account.role,
          formulariosQueAdministra: account.editableForms.map(
            ({ formId }) => formId,
          ),
          identificadorMicrosoft: account.microsoftId,
          criadaEm: account.createdAt,
          ultimoAcesso: account.lastLoginAt,
          foto:
            photo &&
            `data:${photo.contentType};base64,${Buffer.from(photo.content).toString('base64')}`,
        },
        pedidos: orders.map(({ hasFile, form, ...order }) => ({
          ...order,
          formulario: form.nome,
          arquivo: hasFile ? `/api/roteiros/${order.token}` : null,
        })),
        atividades: activity.map(({ createdAt, action, target, details }) => ({
          quando: createdAt,
          acao: action,
          alvo: target,
          detalhes: details,
        })),
      }
    },

    deleteAccount: (user: SessionUser) =>
      transaction(async ({ users, webhooks, audit }) => {
        if (isAdmin(user) && (await users.countAdmins()) === 1) {
          throw new ConflictError(
            'Você é o único administrador. Passe a administração para outra pessoa antes.',
          )
        }
        await webhooks.deleteDeliveriesAbout(user)
        await audit.record({
          actor: { id: user.id, name: DELETED_ACCOUNT, email: '' },
          action: 'CONTA_EXCLUIDA',
          target: DELETED_ACCOUNT,
          ownerId: user.id,
        })
        await audit.anonymize(user, DELETED_ACCOUNT)
        await users.delete(user.id)
      }),

    deleteExpiredRecords: (now = Date.now()) =>
      audit.deleteBefore(new Date(now - auditRetentionInDays * DAY_IN_MS)),
  }
}
