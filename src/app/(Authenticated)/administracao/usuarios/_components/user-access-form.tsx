import { entriesOf } from '@/utils/object'
import type { ManagedUser } from '@/types/user.types'
import { userAccessSchema } from '@/schemas/user-access.schema'
import { Field, SelectField } from '@/components/forms/form-field'
import { MultiSelect } from '@/components/ui/multi-select'
import { type Role, ROLE_LABELS } from '@/constants/roles.constants'
import { useAdminForm } from '@/hooks/use-admin-form'
import { saveUserAccess } from '@/services/admin.service'
import { AdminDialog } from '../../_components/admin-dialog'

const WIDE = 'sm:col-span-2'
const ROLE_GROUPS = [
  {
    label: 'Nível de acesso',
    options: entriesOf(ROLE_LABELS).map(([value, label]) => ({ value, label })),
  },
]
const DESCRIPTIONS: Record<Role, string> = {
  PROFESSOR: 'Reserva e vê só os próprios pedidos.',
  EDITOR: 'Também vê e decide os pedidos dos formulários escolhidos abaixo.',
  ADMIN:
    'Vê tudo e cuida do sistema: permissões, formulários, avisos e auditoria.',
}

interface UserAccessFormProps {
  user: ManagedUser
  forms: { id: string; name: string }[]
  onClose: () => void
}

export function UserAccessForm({ user, forms, onClose }: UserAccessFormProps) {
  const form = useAdminForm({
    initialValues: { role: user.role, formIds: user.formIds },
    schema: userAccessSchema,
    save: (values) => saveUserAccess(user.id, values),
    successMessage: 'Acesso salvo',
    onSaved: onClose,
  })
  const { values, setValues, bind } = form

  return (
    <AdminDialog
      title={user.name}
      description={user.email}
      form={form}
      onClose={onClose}
    >
      <SelectField
        {...bind('role')}
        label="Nível de acesso"
        groups={ROLE_GROUPS}
        fieldClassName={WIDE}
      />
      <p className={`${WIDE} -mt-2 text-sm text-muted-foreground`}>
        {DESCRIPTIONS[values.role]}
      </p>
      {values.role === 'EDITOR' && (
        <Field id="formIds" label="Formulários que pode ver" className={WIDE}>
          <MultiSelect
            id="formIds"
            groups={[
              {
                label: 'Formulários',
                options: forms.map(({ id, name }) => ({
                  value: id,
                  label: name,
                })),
              },
            ]}
            value={values.formIds}
            onChange={(formIds) => setValues({ formIds })}
            placeholder="Selecione os formulários"
            allLabel="Todos"
            searchLabel="Pesquisar formulário"
          />
          {values.formIds.length === 0 && (
            <p
              role="status"
              className="text-sm text-amber-700 dark:text-amber-400"
            >
              Escolha pelo menos um. Sem formulário, o editor não vê nenhum
              pedido.
            </p>
          )}
        </Field>
      )}
    </AdminDialog>
  )
}
