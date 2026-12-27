import type { ComponentProps, ReactNode } from 'react'
import { HelpTip } from '@/components/ui/help-tip'
import { Input } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/multi-select'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/utils/cn'

interface FieldLabelProps {
  id: string
  label: string
  help?: ReactNode
  error?: string
}

export interface SelectOption<Value extends string = string> {
  value: Value
  label: string
  isDisabled?: boolean
}

export interface SelectOptionGroup<Value extends string = string> {
  label: string
  options: SelectOption<Value>[]
}

const ERROR_FIELD = 'border-red-500 text-red-500'

interface FieldProps extends FieldLabelProps {
  className?: string
  children: ReactNode
}

export function Field({
  id,
  label,
  help,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <div className="flex items-center gap-1.5">
        <label
          htmlFor={id}
          className={cn('text-sm font-medium', error && 'text-red-500')}
        >
          {label}
        </label>
        {help && <HelpTip label={label}>{help}</HelpTip>}
      </div>
      {children}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface InputFieldProps
  extends
    FieldLabelProps,
    Omit<ComponentProps<'input'>, keyof FieldLabelProps> {
  fieldClassName?: string
}

export function InputField({
  id,
  label,
  help,
  error,
  fieldClassName,
  ...inputProps
}: InputFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      help={help}
      error={error}
      className={fieldClassName}
    >
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(error && ERROR_FIELD)}
        {...inputProps}
      />
    </Field>
  )
}

interface TextAreaFieldProps
  extends
    FieldLabelProps,
    Omit<ComponentProps<'textarea'>, keyof FieldLabelProps> {
  fieldClassName?: string
}

export function TextAreaField({
  id,
  label,
  help,
  error,
  fieldClassName,
  ...props
}: TextAreaFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      help={help}
      error={error}
      className={fieldClassName}
    >
      <Textarea id={id} aria-invalid={Boolean(error)} {...props} />
    </Field>
  )
}

interface SwitchFieldProps extends Omit<FieldLabelProps, 'error'> {
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function SwitchField({
  id,
  label,
  help,
  description,
  checked,
  onChange,
  className,
}: SwitchFieldProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 rounded-lg border px-4 py-3',
        className,
      )}
    >
      <div className="flex items-center gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          {description && (
            <span className="mt-0.5 block font-normal text-muted-foreground">
              {description}
            </span>
          )}
        </label>
        {help && <HelpTip label={label}>{help}</HelpTip>}
      </div>
      <Switch id={id} checked={checked} onChange={onChange} />
    </div>
  )
}

interface SelectFieldProps<Value extends string> extends FieldLabelProps {
  placeholder?: string
  groups: SelectOptionGroup<Value>[]
  value: Value
  onChange: (value: Value) => void
  fieldClassName?: string
}

export function SelectField<Value extends string>({
  id,
  label,
  help,
  error,
  placeholder,
  groups,
  value,
  onChange,
  fieldClassName,
}: SelectFieldProps<Value>) {
  return (
    <Field
      id={id}
      label={label}
      help={help}
      error={error}
      className={fieldClassName}
    >
      <Select
        value={value}
        onValueChange={(chosen) => onChange(chosen as Value)}
      >
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(error)}
          className={cn('w-full', error && ERROR_FIELD)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {groups.map((group) => (
            <SelectGroup key={group.label}>
              <SelectLabel>{group.label}</SelectLabel>
              {group.options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.isDisabled}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

interface MultiSelectFieldProps extends FieldLabelProps {
  placeholder: string
  groups: SelectOptionGroup[]
  value: string[]
  onChange: (value: string[]) => void
}

export function MultiSelectField({
  id,
  label,
  help,
  error,
  placeholder,
  groups,
  value,
  onChange,
}: MultiSelectFieldProps) {
  return (
    <Field id={id} label={label} help={help} error={error}>
      <MultiSelect
        id={id}
        groups={groups}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        allLabel="Todos"
        searchLabel="Pesquisar opção"
        isInvalid={Boolean(error)}
      />
    </Field>
  )
}
