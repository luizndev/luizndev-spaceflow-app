import type { Shift } from '@/types/shift.types'
import { InputField, SwitchField } from '@/components/forms/form-field'
import { useAdminForm } from '@/hooks/use-admin-form'
import { type ShiftInput, shiftSchema } from '@/schemas/shift.schema'
import { saveShift } from '@/services/admin.service'
import { AdminDialog } from '../../_components/admin-dialog'

const WIDE = 'sm:col-span-2'
const NEW_SHIFT: ShiftInput = {
  name: '',
  startsAt: '',
  endsAt: '',
  isActive: true,
}

export const toShiftValues = ({
  name,
  startsAt,
  endsAt,
  isActive,
}: Shift): ShiftInput => ({ name, startsAt, endsAt, isActive })

interface ShiftFormProps {
  shift: Shift | null
  onClose: () => void
}

export function ShiftForm({ shift, onClose }: ShiftFormProps) {
  const form = useAdminForm({
    initialValues: shift ? toShiftValues(shift) : NEW_SHIFT,
    schema: shiftSchema,
    save: (values) => saveShift(shift?.id, values),
    successMessage: 'Turno salvo',
    onSaved: onClose,
  })
  const { bindInput, bindSwitch } = form

  return (
    <AdminDialog
      title={shift ? 'Editar turno' : 'Novo turno'}
      description="Quem já reservou continua com o horário que escolheu."
      form={form}
      onClose={onClose}
    >
      <InputField
        {...bindInput('name')}
        label="Nome"
        placeholder="Ex.: Matutino"
        fieldClassName={WIDE}
      />
      <InputField {...bindInput('startsAt')} label="Começa às" type="time" />
      <InputField {...bindInput('endsAt')} label="Termina às" type="time" />
      <SwitchField
        {...bindSwitch('isActive')}
        label="Ativo"
        description="Aparece nos formulários"
        className={WIDE}
      />
    </AdminDialog>
  )
}
