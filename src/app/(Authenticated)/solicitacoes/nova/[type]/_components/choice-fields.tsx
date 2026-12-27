import type { ReactNode } from 'react'
import { Star } from 'lucide-react'
import { type FormField } from '@/schemas/form-definition.schema'
import { getOptions } from '@/modules/forms/form-fields'
import { type FieldValue, getScaleSize } from '@/modules/forms/form-answers'
import { cn } from '@/utils/cn'

export interface FieldControl {
  id: string
  label: string
  value: FieldValue | undefined
  error?: string
  onChange: (value: FieldValue) => void
}

export interface ChoiceInputProps {
  field: FormField
  common: FieldControl
}

const RING = 'has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50'

export interface FieldSetProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

export function FieldSet({ id, label, error, children }: FieldSetProps) {
  return (
    <fieldset
      id={id}
      aria-invalid={Boolean(error)}
      className="flex min-w-0 flex-col"
    >
      <legend
        className={cn('mb-2 text-sm font-medium', error && 'text-red-500')}
      >
        {label}
      </legend>
      {children}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </fieldset>
  )
}

interface OptionListProps {
  field: FormField
  type: 'radio' | 'checkbox'
  isChecked: (value: string) => boolean
  onToggle: (value: string) => void
}

function OptionList({ field, type, isChecked, onToggle }: OptionListProps) {
  const groups = field.options ?? []
  const hasGroups = groups.length > 1

  return groups.map(({ group, items }) => (
    <div
      key={group}
      role={hasGroups ? 'group' : undefined}
      aria-label={hasGroups ? group : undefined}
    >
      {hasGroups && (
        <p className="mt-2 px-2 text-xs font-medium text-muted-foreground">
          {group}
        </p>
      )}
      {items.map(({ value, label: optionLabel }) => (
        <label
          key={value}
          className={cn(
            'flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted',
            RING,
          )}
        >
          <input
            type={type}
            name={field.id}
            checked={isChecked(value)}
            onChange={() => onToggle(value)}
            className="size-4 shrink-0 accent-primary outline-none"
          />
          {optionLabel}
        </label>
      ))}
    </div>
  ))
}

export function RadioInput({
  field,
  common: { value, onChange, ...common },
}: ChoiceInputProps) {
  return (
    <FieldSet {...common}>
      <OptionList
        field={field}
        type="radio"
        isChecked={(optionValue) => optionValue === value}
        onToggle={onChange}
      />
    </FieldSet>
  )
}

export function CheckboxInput({
  field,
  common: { value, onChange, ...common },
}: ChoiceInputProps) {
  const selected = Array.isArray(value)
    ? value.filter((item) => typeof item === 'string')
    : []
  const toggle = (value: string) =>
    onChange(
      getOptions(field)
        .map((option) => option.value)
        .filter((option) =>
          option === value
            ? !selected.includes(option)
            : selected.includes(option),
        ),
    )

  return (
    <FieldSet {...common}>
      <OptionList
        field={field}
        type="checkbox"
        isChecked={(value) => selected.includes(value)}
        onToggle={toggle}
      />
    </FieldSet>
  )
}

const getSteps = (field: FormField) =>
  Array.from({ length: getScaleSize(field) }, (_, index) => String(index + 1))

export function ScaleInput({
  field,
  common: { value, onChange, ...common },
}: ChoiceInputProps) {
  return (
    <FieldSet {...common}>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {field.minLabel && <span className="mr-1">{field.minLabel}</span>}
        {getSteps(field).map((step) => (
          <label
            key={step}
            className={cn(
              'flex size-9 cursor-pointer items-center justify-center rounded-full border tabular-nums transition-colors hover:bg-muted has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground',
              RING,
            )}
          >
            <input
              type="radio"
              name={field.id}
              checked={step === value}
              onChange={() => onChange(step)}
              className="sr-only"
            />
            {step}
          </label>
        ))}
        {field.maxLabel && <span className="ml-1">{field.maxLabel}</span>}
      </div>
    </FieldSet>
  )
}

export function RatingInput({
  field,
  common: { value, onChange, ...common },
}: ChoiceInputProps) {
  return (
    <FieldSet {...common}>
      <div className="flex flex-wrap gap-1">
        {getSteps(field).map((step) => (
          <label
            key={step}
            className={cn('relative cursor-pointer rounded-md p-1', RING)}
          >
            <input
              type="radio"
              name={field.id}
              aria-label={`${step} de ${getScaleSize(field)}`}
              checked={step === value}
              onChange={() => onChange(step)}
              className="sr-only"
            />
            <Star
              className={cn(
                'size-7 transition-colors',
                Number(step) <= Number(value)
                  ? 'fill-primary text-primary'
                  : 'text-muted-foreground/50',
              )}
            />
          </label>
        ))}
      </div>
    </FieldSet>
  )
}
