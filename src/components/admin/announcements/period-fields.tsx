import type { AnnouncementFormState } from '@/hooks/use-announcement-form'
import { DateField } from '@/components/reservations/date-field'
import { addDays } from '@/domain/reservations/reservation-dates'

const DURATIONS = [7, 15, 30]
const CHIP =
  'h-8 cursor-pointer rounded-full border px-3 text-xs font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary'

interface PeriodFieldsProps {
  form: Pick<AnnouncementFormState, 'values' | 'bind' | 'setValues'>
  today: string
}

export function PeriodFields({
  form: { values, bind, setValues },
  today,
}: PeriodFieldsProps) {
  const { startsOn, endsOn } = values
  const firstDay = startsOn || today
  const getLastDay = (days: number) => addDays(firstDay, days - 1)

  function changeStart(start: string) {
    setValues({
      startsOn: start,
      ...(endsOn && endsOn < start && { endsOn: '' }),
    })
  }

  return (
    <div role="group" aria-label="Período" className="flex flex-col gap-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          {...bind('startsOn')}
          onChange={changeStart}
          label="Início"
          placeholder="Agora"
          min={today}
          isDisabled={(day) => day < today}
        />
        <DateField
          {...bind('endsOn')}
          label="Fim"
          placeholder="Sem fim"
          min={firstDay}
          isDisabled={(day) => day < firstDay}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {DURATIONS.map((days) => (
          <button
            key={days}
            type="button"
            aria-pressed={endsOn === getLastDay(days)}
            onClick={() => setValues({ endsOn: getLastDay(days) })}
            className={CHIP}
          >
            {days} dias
          </button>
        ))}
        <button
          type="button"
          aria-pressed={!endsOn}
          onClick={() => setValues({ endsOn: '' })}
          className={CHIP}
        >
          Sem fim
        </button>
      </div>
    </div>
  )
}
