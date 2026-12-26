import { entriesOf } from '@/lib/object'
import type { Announcement } from '@/domain/notices/notice.types'
import {
  InputField,
  SwitchField,
  TextAreaField,
} from '@/components/reservations/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SubmitButton } from '@/components/ui/submit-button'
import { type Audience, AUDIENCES } from '@/domain/notices/notice.schema'
import { useAnnouncementForm } from '@/hooks/use-announcement-form'
import { AnnouncementPreview } from './announcement-preview'
import { ConflictChoice } from './conflict-choice'
import { PeriodFields } from './period-fields'

interface AudiencePickerProps {
  value: Audience
  onChange: (audience: Audience) => void
}

function AudiencePicker({ value, onChange }: AudiencePickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Quem vê</legend>
      <div className="flex rounded-lg bg-muted p-1">
        {entriesOf(AUDIENCES).map(([audience, label]) => (
          <label
            key={audience}
            className="flex flex-1 cursor-pointer items-center justify-center rounded-md px-2 py-1.5 text-center text-sm text-muted-foreground transition-colors hover:text-foreground has-checked:bg-background has-checked:font-medium has-checked:text-foreground has-checked:shadow-xs has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="audience"
              checked={audience === value}
              onChange={() => onChange(audience)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface AnnouncementFormProps {
  announcement: Announcement | null
  others: Announcement[]
  onClose: () => void
}

export function AnnouncementForm({
  announcement,
  others,
  onClose,
}: AnnouncementFormProps) {
  const form = useAnnouncementForm({ announcement, others, onSaved: onClose })
  const {
    values,
    errors,
    bind,
    bindInput,
    bindSwitch,
    setValues,
    isLoading,
    today,
    conflicts,
    media,
  } = form

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen && !isLoading) onClose()
      }}
    >
      <DialogContent className="max-h-[92svh] gap-0 overflow-y-auto p-0 sm:max-w-xl md:max-w-4xl">
        <form
          noValidate
          onSubmit={form.handleSubmit}
          className="grid min-w-0 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"
        >
          <div className="flex min-w-0 flex-col gap-5 p-5 sm:p-6">
            <DialogHeader className="text-left">
              <DialogTitle className="text-xl font-medium tracking-[-0.02em]">
                {announcement ? 'Editar comunicado' : 'Novo comunicado'}
              </DialogTitle>
              <DialogDescription>
                Abre quando a pessoa entra no SpaceFlow, uma vez para cada uma.
              </DialogDescription>
            </DialogHeader>
            <InputField {...bindInput('title')} label="Título" />
            <TextAreaField
              {...bindInput('description')}
              label="Texto"
              className="min-h-28"
            />
            <AudiencePicker
              value={values.audience}
              onChange={(audience) => setValues({ audience })}
            />
            <PeriodFields form={form} today={today} />
            {conflicts.length > 0 && (
              <ConflictChoice
                {...bind('onConflict')}
                conflicts={conflicts}
                announcement={values}
                today={today}
              />
            )}
            <div className="mt-auto flex flex-col gap-3">
              <SwitchField
                {...bindSwitch('isActive')}
                label="Ativo"
                help="Desligado, ninguém vê, mesmo dentro do período."
              />
              {announcement && (
                <SwitchField
                  {...bindSwitch('showAgain')}
                  label="Mostrar de novo"
                  help="Abre outra vez também para quem já viu."
                />
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                className="h-10"
                disabled={isLoading}
                onClick={onClose}
              >
                Cancelar
              </Button>
              <SubmitButton isLoading={isLoading} className="h-10 min-w-28">
                Salvar
              </SubmitButton>
            </div>
          </div>
          <AnnouncementPreview
            title={values.title}
            description={values.description}
            media={media}
            error={errors.media}
            onFile={form.chooseFile}
            onRemove={form.removeMedia}
          />
        </form>
      </DialogContent>
    </Dialog>
  )
}
