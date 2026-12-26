import type { Person } from '@/types/user.types'
import type { Transaction } from '@/server/ports/repositories.port'
import { userAccessSchema } from '@/schemas/user-access.schema'
import { ROLE_LABELS } from '@/constants/roles.constants'
import { AppError, ValidationError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'

export function createUserUseCases({
  transaction,
}: {
  transaction: Transaction
}) {
  return {
    async setUserAccess(id: string, input: unknown, admin: Person) {
      const { role, formIds: requested } = parseInput(userAccessSchema, input)
      if (id === admin.id)
        throw new AppError(400, 'Você não pode mudar o seu próprio papel')
      const formIds = role === 'EDITOR' ? [...new Set(requested)] : []

      return transaction(async ({ users, forms, audit }) => {
        const user = await users.findById(id)
        if (!user) throw new AppError(404, 'Usuário não encontrado')
        if ((await forms.countByIds(formIds)) !== formIds.length) {
          throw new ValidationError({
            formIds: 'Um dos formulários não existe mais',
          })
        }
        await users.setAccess(id, { role, formIds })
        await audit.record({
          actor: admin,
          action: 'USUARIO_ALTERADO',
          target: user.name,
          details: `Papel: ${ROLE_LABELS[role]}${role === 'EDITOR' ? ` (${formIds.join(', ') || 'nenhum formulário'})` : ''}`,
          ownerId: id,
          data: {
            usuario: { id, nome: user.name, email: user.email },
            papel: ROLE_LABELS[role],
            formularios: formIds,
          },
        })
        return { role, formIds }
      })
    },
  }
}
