import { CalendarOff } from 'lucide-react'

export function InviteSetup({ missing }: { missing: string[] }) {
  if (missing.length === 0) return null

  return (
    <section
      aria-label="Falta configurar"
      className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
    >
      <CalendarOff aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-medium">Os convites ainda não estão saindo</p>
        <p className="text-muted-foreground">
          Falta definir no servidor: {missing.join(', ')}. O passo a passo está
          no README, em Convite da agenda.
        </p>
      </div>
    </section>
  )
}
