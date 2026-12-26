import { entriesOf, keysOf } from '@/lib/object'
import type { ManagedUser } from '@/domain/auth/user.types'
import { z } from 'zod'
import { SelectField, SwitchField } from '@/components/reservations/form-field'
import { type Role, ROLE_LABELS } from '@/domain/auth/permissions'
import { useAdminForm } from '@/hooks/use-admin-form'
import { saveUserAccess } from '@/services/admin.service'
import { AdminDialog } from './admin-dialog'

const WIDE = 'sm:col-span-2'
const ROLE_GROUPS = [
  {
    label: 'Papel',
    options: entriesOf(ROLE_LABELS).map(([value, label]) => ({ value, label })),
  },
]
const DESCRIPTIONS: Record<Role, string> = {
  PROFESSOR: 'Reserva e vê só os próprios pedidos.',
  EDITOR: 'Também vê e decide os pedidos dos formulários marcados abaixo.',
  ADMIN:
    'Vê tudo e cuida do sistema: permissões, formulários, avisos e auditoria.',
}

const schema = z.object({
  role: z.enum(keysOf(ROLE_LABELS)),
  formIds: z.array(z.string()),
})

interface UserAccessFormProps {
  user: ManagedUser
  forms: { id: string; nome: string }[]
  onClose: () => void
}

export function UserAccessForm({ user, forms, onClose }: UserAccessFormProps) {
  const form = useAdminForm({
    initialValues: { role: user.role, formIds: user.formIds },
    schema,
    save: (values) => saveUserAccess(user.id, values),
    successMessage: 'Acesso salvo',
    onSaved: onClose,
  })
  const { values, setValues, bind } = form

  const toggleForm = (id: string, isChecked: boolean) =>
    setValues({
      formIds: isChecked
        ? [...values.formIds, id]
        : values.formIds.filter((formId) => formId !== id),
    })

  return (
    <AdminDialog
      title={user.name}
      description={user.email}
      form={form}
      onClose={onClose}
    >
      <SelectField
        {...bind('role')}
        label="Papel"
        groups={ROLE_GROUPS}
        fieldClassName={WIDE}
      />
      <p className={`${WIDE} -mt-2 text-sm text-muted-foreground`}>
        {DESCRIPTIONS[values.role]}
      </p>
      {values.role === 'EDITOR' && (
        <fieldset className={`${WIDE} flex flex-col gap-2`}>
          <legend className="mb-2 text-sm font-medium">
            Formulários que administra
          </legend>
          {forms.map(({ id, nome }) => (
            <SwitchField
              key={id}
              id={`form-${id}`}
              label={nome}
              checked={values.formIds.includes(id)}
              onChange={(isChecked) => toggleForm(id, isChecked)}
            />
          ))}
          {values.formIds.length === 0 && (
            <p
              role="status"
              className="text-sm text-amber-700 dark:text-amber-400"
            >
              Marque pelo menos um. Sem formulário, o editor não vê nenhum
              pedido.
            </p>
          )}
        </fieldset>
      )}
    </AdminDialog>
  )
}
