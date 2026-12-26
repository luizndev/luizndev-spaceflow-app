import type { Person } from '@/domain/auth/user.types'
import { keysOf } from '@/lib/object'
import type { Transaction } from '@/server/ports/repositories.port'
import { z } from 'zod'
import { ROLE_LABELS } from '@/domain/auth/permissions'
import { AppError, ValidationError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'

const accessSchema = z.object({
  role: z.enum(keysOf(ROLE_LABELS), 'Escolha um papel'),
  formIds: z.array(z.string()).max(100).default([]),
})

export function createUserUseCases({
  transaction,
}: {
  transaction: Transaction
}) {
  return {
    async setUserAccess(id: string, input: unknown, admin: Person) {
      const { role, formIds: requested } = parseInput(accessSchema, input)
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
