import type { Announcement, Period } from '@/domain/notices/notice.types'
import { TriangleAlert } from 'lucide-react'
import { getReplacement } from '@/domain/notices/announcement-period'
import {
  AUDIENCES,
  type ConflictChoice as ConflictAnswer,
} from '@/domain/notices/notice.schema'
import { formatData, formatPeriod } from '@/lib/format'
import { cn } from '@/lib/utils'

function describeReplacement(
  conflict: Announcement,
  announcement: Period,
  today: string,
) {
  const { endsOn } = getReplacement(conflict, announcement, today)
  return endsOn
    ? `"${conflict.title}" passa a terminar em ${formatData(endsOn)}.`
    : `"${conflict.title}" é desativado.`
}

interface ChoiceProps {
  value: ConflictAnswer
  title: string
  description: string
  selected: ConflictAnswer
  onChange: (value: ConflictAnswer) => void
}

function Choice({
  value,
  title,
  description,
  selected,
  onChange,
}: ChoiceProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border bg-background p-3 transition-colors hover:border-primary/60 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
      <input
        type="radio"
        name="onConflict"
        checked={value === selected}
        onChange={() => onChange(value)}
        className="mt-0.5 size-4 shrink-0 accent-primary outline-none"
      />
      <span>
        <span className="block font-medium">{title}</span>
        <span className="mt-0.5 block text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  )
}

interface ConflictChoiceProps {
  conflicts: Announcement[]
  announcement: Period
  today: string
  value: ConflictAnswer
  error?: string
  onChange: (value: ConflictAnswer) => void
}

export function ConflictChoice({
  conflicts,
  announcement,
  today,
  value,
  error,
  onChange,
}: ConflictChoiceProps) {
  return (
    <fieldset
      className={cn(
        'rounded-xl border border-form-ambar/50 bg-form-ambar/10 p-4 text-sm',
        error && 'border-red-500',
      )}
    >
      <legend className="sr-only">Conflito de período</legend>
      <div role="status" className="flex gap-3">
        <TriangleAlert
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-form-ambar"
        />
        <div className="min-w-0">
          <p className="font-semibold">
            {conflicts.length === 1
              ? 'Já existe um comunicado nesse período'
              : `Já existem ${conflicts.length} comunicados nesse período`}
          </p>
          <ul className="mt-1 text-muted-foreground">
            {conflicts.map((conflict) => (
              <li key={conflict.id} className="break-words">
                {conflict.title} ({AUDIENCES[conflict.audience].toLowerCase()},{' '}
                {formatPeriod(conflict).toLowerCase()})
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <Choice
          value="MANTER"
          title="Manter os dois"
          description="A pessoa vê um depois do outro."
          selected={value}
          onChange={onChange}
        />
        <Choice
          value="SUBSTITUIR"
          title="Substituir pelo novo"
          description={conflicts
            .map((conflict) =>
              describeReplacement(conflict, announcement, today),
            )
            .join(' ')}
          selected={value}
          onChange={onChange}
        />
      </div>
      {error && <p className="mt-3 text-red-500">{error}</p>}
    </fieldset>
  )
}
