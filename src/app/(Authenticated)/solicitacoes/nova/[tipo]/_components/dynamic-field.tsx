import type { FieldType } from '@/constants/form-options.constants'
import type { DynamicFormState } from '@/hooks/use-dynamic-form'
import type { ComponentType } from 'react'
import {
  type FieldValue,
  getAvailableGroups,
} from '@/modules/forms/form-answers'
import {
  type FieldOption,
  type FormDefinition,
  type FormField,
  type OptionGroup,
} from '@/schemas/form-definition.schema'
import { getOptions } from '@/modules/forms/form-fields'
import { getPhotoUrl } from '@/modules/forms/form-photos'
import { isRoomBusy } from '@/modules/reservations/room-lock'
import { cn } from '@/utils/cn'
import { AttachmentField } from './attachment-field'
import {
  CheckboxInput,
  type FieldControl,
  RadioInput,
  RatingInput,
  ScaleInput,
} from './choice-fields'
import { DatePicker } from './date-picker'
import {
  InputField,
  SelectField,
  TextAreaField,
} from '@/components/forms/form-field'
import { LabPicker } from './lab-picker'

const WIDE = 'md:col-span-2'

interface FieldInputProps {
  field: FormField
  form: DynamicFormState
  definicao: FormDefinition
  common: FieldControl
}

const toText = (value: FieldValue | undefined) =>
  typeof value === 'string' ? value : ''

const toGroups = <Extra extends object>(
  groups: OptionGroup[],
  getExtra: (option: FieldOption) => Extra,
) =>
  groups.map(({ grupo, itens }) => ({
    label: grupo,
    options: itens.map((item) => ({
      value: item.valor,
      label: item.rotulo,
      ...getExtra(item),
    })),
  }))

function DateInput({ field, form, common }: FieldInputProps) {
  return (
    <DatePicker
      {...common}
      value={toText(form.values.data)}
      minimumDays={form.minimumDays}
      label={field.rotulo}
    />
  )
}

const INPUT_TYPES: Partial<Record<FieldType, string>> = {
  numero: 'number',
  dia: 'date',
  horario: 'time',
}

function TextInput({ field, common }: FieldInputProps) {
  return (
    <InputField
      {...common}
      value={toText(common.value)}
      type={INPUT_TYPES[field.tipo] ?? 'text'}
      placeholder={field.placeholder}
      onChange={(event) => common.onChange(event.target.value)}
    />
  )
}

function ParagraphInput({ field, common }: FieldInputProps) {
  return (
    <TextAreaField
      {...common}
      value={toText(common.value)}
      placeholder={field.placeholder}
      onChange={(event) => common.onChange(event.target.value)}
    />
  )
}

const canCheckRooms = (form: DynamicFormState, { bloqueio }: FormDefinition) =>
  bloqueio === 'dia' || (bloqueio === 'turno' && Boolean(form.shift))

function OptionsInput({ field, form, definicao, common }: FieldInputProps) {
  const isLocked = field.id === 'ambiente' && canCheckRooms(form, definicao)
  const getExtra = ({ valor }: FieldOption) => ({
    isDisabled:
      isLocked &&
      isRoomBusy(
        { ambiente: valor, turno: form.shift, bloqueio: definicao.bloqueio },
        form.busyRooms,
      ),
  })
  return (
    <SelectField
      {...common}
      value={toText(common.value)}
      placeholder={field.placeholder || 'Selecione'}
      groups={toGroups(field.opcoes ?? [], getExtra)}
    />
  )
}

function LabInput({ field, form, definicao, common }: FieldInputProps) {
  const data = toText(form.values.data)
  const isLocked = definicao.bloqueio !== 'nenhum'
  const dependsOnDate =
    isLocked ||
    getOptions(field).some(({ diasIndisponiveis }) => diasIndisponiveis?.length)

  const dependsOnShift = definicao.bloqueio === 'turno' && !form.shift

  if (dependsOnShift || (dependsOnDate && !data)) {
    return (
      <p
        className={cn(
          'rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground',
          common.error && 'border-red-500 text-red-500',
        )}
      >
        {dependsOnShift
          ? 'Escolha a data e o turno para ver os espaços livres.'
          : 'Escolha a data da reserva para ver os espaços livres.'}
      </p>
    )
  }

  const busyLabs = getOptions(field)
    .map(({ valor }) => valor)
    .filter((ambiente) =>
      isRoomBusy(
        { ambiente, turno: form.shift, bloqueio: definicao.bloqueio },
        form.busyRooms,
      ),
    )
  return (
    <LabPicker
      {...common}
      value={toText(common.value)}
      groups={toGroups(getAvailableGroups(field, data), ({ imagem }) => ({
        image: getPhotoUrl(imagem),
      }))}
      busyLabs={busyLabs}
      blocksBusy={isLocked}
    />
  )
}

const FileInput = ({ common }: FieldInputProps) => (
  <AttachmentField
    {...common}
    value={common.value instanceof File ? common.value : null}
  />
)

const Notice = ({ field }: FieldInputProps) => (
  <p className="rounded-lg border bg-muted p-4 text-sm">{field.rotulo}</p>
)

const INPUTS: Record<FieldType, ComponentType<FieldInputProps>> = {
  data: DateInput,
  texto: TextInput,
  paragrafo: ParagraphInput,
  numero: TextInput,
  dia: TextInput,
  horario: TextInput,
  escolha: RadioInput,
  caixas: CheckboxInput,
  selecao: OptionsInput,
  turno: OptionsInput,
  laboratorio: LabInput,
  arquivo: FileInput,
  escala: ScaleInput,
  classificacao: RatingInput,
  aviso: Notice,
}

interface DynamicFieldProps {
  field: FormField
  form: DynamicFormState
  definicao: FormDefinition
}

export function DynamicField({ field, form, definicao }: DynamicFieldProps) {
  const Input = INPUTS[field.tipo]
  const common = {
    id: field.id,
    label: field.rotulo,
    value: form.values[field.id],
    error: form.getError(field.id),
    onChange: (value: FieldValue) => form.setValue(field.id, value),
  }

  return (
    <div
      onBlur={() => form.visit(field.id)}
      className={cn('min-w-0', field.largura === 'inteira' && WIDE)}
    >
      <Input field={field} form={form} definicao={definicao} common={common} />
    </div>
  )
}
