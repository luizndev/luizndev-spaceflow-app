import { Copy, Ellipsis, Mail, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { getTrigger } from '@/constants/email-triggers.constants'
import { useAdminAction } from '@/hooks/use-admin-action'
import type { SavedEmailTemplate } from '@/server/ports/email-template.repository.port'
import {
  deleteEmailTemplate,
  duplicateEmailTemplate,
  setEmailTemplateActive,
} from '@/services/email.service'
import { cn } from '@/utils/cn'
import { formatDateTime } from '@/utils/format'
import { EmailThumbnail } from './email-thumbnail'
import { TRIGGER_ICONS } from './trigger-icons'

interface TemplateCardProps {
  template: SavedEmailTemplate
  formNames: Record<string, string>
}

function getHistory({ sentCount, lastSentAt }: SavedEmailTemplate) {
  if (!lastSentAt) return 'Nenhum envio ainda'
  const times = sentCount === 1 ? '1 envio' : `${sentCount} envios`
  return `${times}, o último em ${formatDateTime(lastSentAt)}`
}

export function TemplateCard({ template, formNames }: TemplateCardProps) {
  const { id, name, trigger, formIds, isActive, design, html, lastError } =
    template
  const { label, recipient } = getTrigger(trigger)
  const { isLoading, run } = useAdminAction()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const TriggerIcon = TRIGGER_ICONS[trigger]
  const href = `/administracao/emails/${id}`

  return (
    <article
      aria-label={name}
      className="group relative flex flex-col rounded-xl border bg-card transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-md"
    >
      <div className={cn(!isActive && 'opacity-50 grayscale')}>
        <EmailThumbnail design={design} html={html} />
      </div>
      <span className="absolute left-5 top-52 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-xl border bg-card text-primary shadow-sm">
        <Mail aria-hidden="true" className="size-5" />
      </span>
      <div className="flex flex-1 flex-col gap-3 p-5 pt-9">
        <div>
          <h3 className="font-semibold tracking-[-0.02em]">
            <AppLink
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
            >
              {name}
            </AppLink>
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <TriggerIcon aria-hidden="true" className="size-4 shrink-0" />
            {label}, para {recipient.toLowerCase()}
          </p>
        </div>
        {formIds.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Só em{' '}
            {formIds.map((formId) => formNames[formId] ?? formId).join(', ')}
          </p>
        )}
        {lastError && (
          <p role="alert" className="text-sm text-destructive">
            Último envio falhou: {lastError}
          </p>
        )}
        <div className="mt-auto flex items-center gap-2 border-t pt-4">
          <p className="mr-auto text-xs text-muted-foreground">
            {getHistory(template)}
          </p>
          <div className="relative z-10 flex items-center gap-1">
            <Switch
              id={`ativo-${id}`}
              aria-label={`Enviar ${name}`}
              checked={isActive}
              disabled={isLoading}
              onChange={(checked) =>
                run(
                  () => setEmailTemplateActive(id, checked),
                  checked ? 'Template ligado' : 'Template desligado',
                )
              }
            />
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Mais ações de ${name}`}
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <AppLink href={href}>
                    <Pencil /> Editar
                  </AppLink>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    run(() => duplicateEmailTemplate(id), 'Cópia criada')
                  }
                >
                  <Copy /> Duplicar
                </DropdownMenuItem>
                <ConfirmDialog
                  trigger={
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={(event) => event.preventDefault()}
                    >
                      <Trash2 /> Excluir
                    </DropdownMenuItem>
                  }
                  title={`Excluir "${name}"?`}
                  description="Não dá para desfazer. Para só parar de enviar, desligue."
                  confirmLabel="Excluir"
                  isLoading={isLoading}
                  onConfirm={() =>
                    run(() => deleteEmailTemplate(id), 'Template excluído')
                  }
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </article>
  )
}
