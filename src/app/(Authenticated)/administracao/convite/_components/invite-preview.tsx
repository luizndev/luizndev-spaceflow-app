import { CalendarClock, MapPin, Users } from 'lucide-react'
import { SAMPLE_INVITE_VALUES } from '@/constants/invite.constants'
import { fillTemplate } from '@/modules/calendar/invite-template'
import type { InviteTemplate } from '@/schemas/invite.schema'

const { data, inicio, fim, espaco, solicitante } = SAMPLE_INVITE_VALUES
const DETAILS = [
  { Icon: CalendarClock, text: `${data}, das ${inicio} às ${fim}` },
  { Icon: MapPin, text: espaco },
  {
    Icon: Users,
    text: `${solicitante} (obrigatória) e quem edita o formulário (opcional)`,
  },
]

type InvitePreviewProps = Pick<InviteTemplate, 'title' | 'description'>

export function InvitePreview({ title, description }: InvitePreviewProps) {
  return (
    <section
      aria-label="Como fica na agenda"
      className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5 lg:sticky lg:top-4"
    >
      <p className="text-sm text-muted-foreground">
        Como fica na agenda, com dados de exemplo
      </p>
      <h2 className="break-words border-l-4 border-primary pl-3 text-xl font-semibold tracking-[-0.02em]">
        {fillTemplate(title, SAMPLE_INVITE_VALUES)}
      </h2>
      <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
        {DETAILS.map(({ Icon, text }) => (
          <li key={text} className="flex gap-2.5">
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {text}
          </li>
        ))}
      </ul>
      <p className="whitespace-pre-line break-words border-t pt-4 text-sm leading-relaxed">
        {fillTemplate(description, SAMPLE_INVITE_VALUES)}
      </p>
    </section>
  )
}
