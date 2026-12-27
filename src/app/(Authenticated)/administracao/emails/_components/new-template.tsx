'use client'

import { useState } from 'react'
import {
  EMAIL_TRIGGERS,
  type EmailTrigger,
  getTrigger,
} from '@/constants/email-triggers.constants'
import type { TemplateForm } from '@/modules/emails/email-variables'
import { createStarterTemplate } from '@/modules/emails/starter-templates'
import { keysOf } from '@/utils/object'
import { EmailEditor } from './email-editor/email-editor'
import { TRIGGER_ICONS } from './trigger-icons'

const GROUPS = ['Reservas', 'Conta'] as const

function TriggerCard({
  trigger,
  onChoose,
}: {
  trigger: EmailTrigger
  onChoose: () => void
}) {
  const { label, description, recipient } = getTrigger(trigger)
  const Icon = TRIGGER_ICONS[trigger]
  return (
    <button
      type="button"
      onClick={onChoose}
      className="flex cursor-pointer gap-4 rounded-xl border bg-card p-5 text-left outline-none transition-[border-color,box-shadow] hover:border-primary/60 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span>
        <span className="block font-semibold tracking-[-0.02em]">{label}</span>
        <span className="mt-1 block text-sm text-muted-foreground">
          {description}
        </span>
        <span className="mt-2 block text-xs text-muted-foreground">
          Para: {recipient.toLowerCase()}
        </span>
      </span>
    </button>
  )
}

export function NewTemplate({ forms }: { forms: TemplateForm[] }) {
  const [trigger, setTrigger] = useState<EmailTrigger | null>(null)
  if (trigger)
    return (
      <EmailEditor
        id={null}
        template={createStarterTemplate(trigger)}
        forms={forms}
      />
    )

  return GROUPS.map((group) => (
    <section key={group} aria-labelledby={`gatilhos-${group}`}>
      <h2
        id={`gatilhos-${group}`}
        className="mb-4 text-lg font-semibold tracking-[-0.02em]"
      >
        {group}
      </h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {keysOf(EMAIL_TRIGGERS)
          .filter((key) => getTrigger(key).group === group)
          .map((key) => (
            <TriggerCard
              key={key}
              trigger={key}
              onChoose={() => setTrigger(key)}
            />
          ))}
      </div>
    </section>
  ))
}
