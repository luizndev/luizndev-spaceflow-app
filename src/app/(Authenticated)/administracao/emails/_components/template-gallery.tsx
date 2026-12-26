'use client'

import { EmptyState } from '@/components/ui/empty-state'
import { getTrigger } from '@/constants/email-triggers.constants'
import type { SavedEmailTemplate } from '@/server/ports/email-template.repository.port'
import { TemplateCard } from './template-card'

interface TemplateGalleryProps {
  templates: SavedEmailTemplate[]
  formNames: Record<string, string>
}

const GROUPS = ['Reservas', 'Conta'] as const

export function TemplateGallery({
  templates,
  formNames,
}: TemplateGalleryProps) {
  if (templates.length === 0)
    return (
      <EmptyState
        title="Nenhum template ainda"
        description="Sem templates, o SpaceFlow não envia e-mails. Crie o primeiro em Novo template."
      />
    )

  return GROUPS.map((group) => {
    const items = templates.filter(
      ({ trigger }) => getTrigger(trigger).group === group,
    )
    return (
      items.length > 0 && (
        <section key={group} aria-labelledby={`grupo-${group}`}>
          <h2
            id={`grupo-${group}`}
            className="mb-4 text-lg font-semibold tracking-[-0.02em]"
          >
            {group}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                formNames={formNames}
              />
            ))}
          </div>
        </section>
      )
    )
  })
}
