import type { FieldOption } from '@/domain/forms/form-definition'
import { SlidersHorizontal } from 'lucide-react'
import { InputField } from '@/components/reservations/form-field'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { WEEKDAYS } from '@/domain/forms/form-options.constants'
import { cn } from '@/lib/utils'
import { SHOWN_ON_HOVER } from './form-groups'

interface WeekdaysProps {
  closed: number[]
  onChange: (days?: number[]) => void
}

function Weekdays({ closed, onChange }: WeekdaysProps) {
  function toggle(day: number) {
    const days = closed.includes(day)
      ? closed.filter((item) => item !== day)
      : [...closed, day].sort()
    onChange(days.length > 0 ? days : undefined)
  }

  return (
    <div role="group" aria-label="Dias em que funciona">
      <p className="mb-2 text-sm font-medium">Funciona em</p>
      <div className="flex gap-1.5">
        {WEEKDAYS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={!closed.includes(value)}
            onClick={() => toggle(value)}
            className="h-9 flex-1 cursor-pointer rounded-md border text-xs font-medium text-muted-foreground outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

interface OptionRulesProps {
  option: FieldOption
  hasWeekdays: boolean
  onChange: (changes: Partial<FieldOption>) => void
}

export function OptionRules({
  option,
  hasWeekdays,
  onChange,
}: OptionRulesProps) {
  const { antecedenciaDias, diasIndisponiveis = [] } = option
  const closedDays = WEEKDAYS.filter(({ value }) =>
    diasIndisponiveis.includes(value),
  ).map(({ label }) => label)
  const summary = [
    antecedenciaDias !== undefined && `${antecedenciaDias} dias antes`,
    closedDays.length > 0 && `Fecha ${closedDays.join(', ')}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={`Regras de ${option.rotulo}`}
          className={cn(
            'h-8 shrink-0 cursor-pointer rounded-full px-2.5 text-xs font-normal text-muted-foreground',
            !summary && SHOWN_ON_HOVER,
          )}
        >
          <span className="hidden sm:inline">{summary}</span>
          <SlidersHorizontal className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="flex w-72 flex-col gap-4 rounded-xl p-4"
      >
        <InputField
          id="prazo-da-opcao"
          label="Dias de antecedência"
          help="Só para esta opção. Vazio usa o prazo do formulário."
          type="number"
          min="0"
          placeholder="Do formulário"
          value={antecedenciaDias ?? ''}
          onChange={({ target }) =>
            onChange({
              antecedenciaDias:
                target.value === '' ? undefined : Number(target.value),
            })
          }
        />
        {hasWeekdays && (
          <Weekdays
            closed={diasIndisponiveis}
            onChange={(days) => onChange({ diasIndisponiveis: days })}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
