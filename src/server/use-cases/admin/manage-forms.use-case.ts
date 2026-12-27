import type { Person } from '@/types/user.types'
import { keysOf } from '@/utils/object'
import type { Transaction } from '@/server/ports/repositories.port'
import { formSchema } from '@/schemas/form-definition.schema'
import { AppError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'

const CHANGE_LABELS = {
  name: 'nome',
  description: 'descrição',
  position: 'posição',
  isActive: 'situação',
  definition: 'campos e regras',
}

const toComparable = (value: unknown) =>
  JSON.stringify(value, (_, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(
          Object.entries(item).sort(([a], [b]) => a.localeCompare(b)),
        )
      : item,
  )

export function createFormUseCases({
  transaction,
}: {
  transaction: Transaction
}) {
  return {
    async createForm(input: unknown, admin: Person) {
      const form = parseInput(formSchema, input)
      return transaction(async ({ forms, audit }) => {
        await forms.create(form)
        await audit.record({
          actor: admin,
          action: 'FORMULARIO_CRIADO',
          target: form.name,
        })
        return { id: form.id }
      })
    },

    async updateForm(id: string, input: unknown, admin: Person) {
      const { id: _, ...form } = parseInput(formSchema, {
        ...Object(input),
        id,
      })
      return transaction(async ({ forms, audit }) => {
        const current = await forms.findById(id)
        if (!current) throw new AppError(404, 'Formulário não encontrado')

        const changes = keysOf(CHANGE_LABELS).filter(
          (key) => toComparable(current[key]) !== toComparable(form[key]),
        )
        if (changes.length > 0) {
          await forms.update(id, form)
          const details = `Mudou: ${changes.map((key) => CHANGE_LABELS[key]).join(', ')}`
          await audit.record({
            actor: admin,
            action: 'FORMULARIO_ALTERADO',
            target: form.name,
            details,
          })
        }
        return { id }
      })
    },
  }
}
