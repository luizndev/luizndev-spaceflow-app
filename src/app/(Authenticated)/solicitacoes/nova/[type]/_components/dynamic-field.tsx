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
  MultiSelectField,
  SelectField,
  TextAreaField,
} from '@/components/forms/form-field'
import { ItemsInput } from './items-input'
import { LabPicker } from './lab-picker'

const WIDE = 'md:col-span-2'

interface FieldInputProps {
  field: FormField
  form: DynamicFormState
  definition: FormDefinition
  common: FieldControl
}

const toText = (value: FieldValue | undefined) =>
  typeof value === 'string' ? value : ''

const toGroups = <Extra extends object>(
  groups: OptionGroup[],
  getExtra: (option: FieldOption) => Extra,
) =>
  groups.map(({ group, items }) => ({
    label: group,
    options: items.map((item) => ({
      value: item.value,
      label: item.label,
      ...getExtra(item),
    })),
  }))

function DateInput({ field, form, common }: FieldInputProps) {
  return (
    <DatePicker
      {...common}
      value={toText(form.values.date)}
      minimumDays={form.minimumDays}
      label={field.label}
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
      type={INPUT_TYPES[field.type] ?? 'text'}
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

const canCheckRooms = (form: DynamicFormState, { lock }: FormDefinition) =>
  lock === 'dia' || (lock === 'turno' && Boolean(form.shift))

function OptionsInput({ field, form, definition, common }: FieldInputProps) {
  const isLocked = field.id === 'room' && canCheckRooms(form, definition)
  const getExtra = ({ value }: FieldOption) => ({
    isDisabled:
      isLocked &&
      isRoomBusy(
        { room: value, shift: form.shift, lock: definition.lock },
        form.busyRooms,
      ),
  })
  return (
    <SelectField
      {...common}
      value={toText(common.value)}
      placeholder={field.placeholder || 'Selecione'}
      groups={toGroups(field.options ?? [], getExtra)}
    />
  )
}

function MultiOptionsInput({ field, common }: FieldInputProps) {
  return (
    <MultiSelectField
      {...common}
      value={
        Array.isArray(common.value)
          ? common.value.filter((item) => typeof item === 'string')
          : []
      }
      placeholder={field.placeholder || 'Selecione'}
      groups={toGroups(field.options ?? [], () => ({}))}
    />
  )
}

function LabInput({ field, form, definition, common }: FieldInputProps) {
  const date = toText(form.values.date)
  const isLocked = definition.lock !== 'nenhum'
  const dependsOnDate =
    isLocked ||
    getOptions(field).some(({ unavailableDays }) => unavailableDays?.length)

  const dependsOnShift = definition.lock === 'turno' && !form.shift

  if (dependsOnShift || (dependsOnDate && !date)) {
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
    .map(({ value }) => value)
    .filter((room) =>
      isRoomBusy(
        { room, shift: form.shift, lock: definition.lock },
        form.busyRooms,
      ),
    )
  return (
    <LabPicker
      {...common}
      value={toText(common.value)}
      groups={toGroups(getAvailableGroups(field, date), ({ image }) => ({
        image: getPhotoUrl(image),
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
  <p className="rounded-lg border bg-muted p-4 text-sm">{field.label}</p>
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
  multiselecao: MultiOptionsInput,
  itens: ItemsInput,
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
  definition: FormDefinition
}

export function DynamicField({ field, form, definition }: DynamicFieldProps) {
  const Input = INPUTS[field.type]
  const common = {
    id: field.id,
    label: field.label,
    value: form.values[field.id],
    error: form.getError(field.id),
    onChange: (value: FieldValue) => form.setValue(field.id, value),
  }

  return (
    <div
      onBlur={() => form.visit(field.id)}
      className={cn('min-w-0', field.width === 'inteira' && WIDE)}
    >
      <Input
        field={field}
        form={form}
        definition={definition}
        common={common}
      />
    </div>
  )
}
