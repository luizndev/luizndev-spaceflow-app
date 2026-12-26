'use client'

import type { ReservationForm } from '@/schemas/form-definition.schema'
import { Content, List, Root, Trigger } from '@radix-ui/react-tabs'
import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SwitchField } from '@/components/forms/form-field'
import { useFormEditor } from '@/hooks/use-form-editor'
import { IconButton } from '@/components/ui/icon-button'
import { QuestionsTab } from './questions-tab'
import { SettingsTab } from './settings-tab'

const TAB =
  'relative h-14 cursor-pointer px-3 text-sm font-medium text-muted-foreground outline-none transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full hover:text-foreground focus-visible:text-foreground focus-visible:after:bg-ring data-[state=active]:text-foreground data-[state=active]:after:bg-primary'

function Problems({ problems }: { problems: string[] }) {
  if (problems.length === 0) return null
  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/40 bg-card p-5 text-sm"
    >
      <p className="font-semibold text-destructive">Corrija antes de salvar:</p>
      <ul className="mt-2 list-disc pl-5">
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
    </div>
  )
}

export function FormEditor({
  reservationForm,
}: {
  reservationForm?: ReservationForm
}) {
  const editor = useFormEditor(reservationForm)
  const { form, isDirty, isLoading, isPublished, problems, update, save } =
    editor

  return (
    <Root
      defaultValue="perguntas"
      className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-4 xl:pr-16"
    >
      <div className="sticky top-0 z-40 -mt-4 flex flex-wrap items-center gap-x-2 border-b bg-background">
        <List className="flex">
          <Trigger value="perguntas" className={TAB}>
            Perguntas
          </Trigger>
          <Trigger value="configuracoes" className={TAB}>
            Configurações
          </Trigger>
        </List>
        <div className="ml-auto flex items-center gap-2 py-2">
          <span
            role="status"
            className="hidden text-xs text-muted-foreground sm:inline"
          >
            {isDirty && 'Alterações não salvas'}
          </span>
          <SwitchField
            id="ativo"
            label="Ativo"
            checked={form.isActive}
            onChange={(isActive) => update({ isActive })}
            className="gap-2 border-0 px-2 py-0"
          />
          {isPublished && (
            <IconButton asChild label="Ver formulário">
              <a
                href={`/solicitacoes/nova/${form.id}`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink />
              </a>
            </IconButton>
          )}
          <Button
            type="button"
            className="h-9 cursor-pointer px-5"
            disabled={isLoading}
            onClick={save}
          >
            Salvar
          </Button>
        </div>
      </div>
      <Problems problems={problems} />
      <Content value="perguntas" className="outline-none">
        <QuestionsTab editor={editor} />
      </Content>
      <Content value="configuracoes" className="outline-none">
        <SettingsTab editor={editor} />
      </Content>
    </Root>
  )
}
