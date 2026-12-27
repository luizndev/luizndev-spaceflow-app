import { MultiSelectField, SelectField } from '@/components/forms/form-field'
import {
  EMAIL_TRIGGERS,
  getTrigger,
} from '@/constants/email-triggers.constants'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import type { VariableGroup } from '@/modules/emails/email-variables'
import { keysOf } from '@/utils/object'
import { toPlaceholder } from '@/utils/placeholders'
import { VariableInput } from './variable-input'

const TRIGGER_GROUPS = (['Reservas', 'Conta'] as const).map((group) => ({
  label: group,
  options: keysOf(EMAIL_TRIGGERS)
    .filter((trigger) => getTrigger(trigger).group === group)
    .map((value) => ({ value, label: getTrigger(value).label })),
}))

interface VariableListProps {
  groups: VariableGroup[]
  hint: string
  onInsert?: (key: string) => void
}

function VariableList({ groups, hint, onInsert }: VariableListProps) {
  return (
    <section aria-labelledby="dados-do-gatilho" className="flex flex-col gap-4">
      <div>
        <h2 id="dados-do-gatilho" className="text-sm font-medium">
          Dados deste gatilho
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      </div>
      {groups.map(({ label, variables }) => (
        <div key={label}>
          <p className="mb-2 text-xs text-muted-foreground">{label}</p>
          <div className="flex flex-wrap gap-1.5">
            {variables.map(({ key, label: name }) => (
              <button
                key={key}
                type="button"
                draggable
                title={toPlaceholder(key)}
                disabled={!onInsert}
                onDragStart={({ dataTransfer }) => {
                  dataTransfer.setData('text/plain', toPlaceholder(key))
                  dataTransfer.effectAllowed = 'copy'
                }}
                onClick={() => onInsert?.(key)}
                className="cursor-grab select-none rounded-md border bg-muted/60 px-2.5 py-1 text-xs outline-none transition-colors hover:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

export function SendingSettings({ editor }: { editor: EmailEditorState }) {
  const {
    template,
    forms,
    variableGroups,
    codeGroups,
    isHtml,
    textEditor,
    codeEditor,
    update,
  } = editor
  const insertInText = (key: string) =>
    textEditor
      ?.chain()
      .focus()
      .insertContent({ type: 'variable', attrs: { key } })
      .run()
  const insertInCode = (key: string) => codeEditor?.insert(toPlaceholder(key))
  const insert = isHtml ? insertInCode : insertInText
  const { description, recipient, hasReservation } = getTrigger(
    template.trigger,
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <SelectField
          id="gatilho"
          label="Quando enviar"
          groups={TRIGGER_GROUPS}
          value={template.trigger}
          onChange={(trigger) => update({ trigger })}
        />
        <p className="text-sm text-muted-foreground">
          {description} Vai para: {recipient.toLowerCase()}.
        </p>
      </div>
      {hasReservation && (
        <MultiSelectField
          id="formularios"
          label="Só nestes formulários"
          help="Vazio, vale para todos. Um template de um formulário substitui o geral naquele formulário."
          placeholder="Todos os formulários"
          groups={[
            {
              label: 'Formulários',
              options: forms.map(({ id, name }) => ({
                value: id,
                label: name,
              })),
            },
          ]}
          value={template.formIds}
          onChange={(formIds) => update({ formIds })}
        />
      )}
      <VariableInput
        id="assunto"
        label="Assunto"
        value={template.subject}
        groups={variableGroups}
        onChange={(subject) => update({ subject }, 'subject')}
      />
      <VariableInput
        id="previa"
        label="Prévia"
        help="O trecho que aparece ao lado do assunto na caixa de entrada."
        value={template.preheader}
        groups={variableGroups}
        onChange={(preheader) => update({ preheader }, 'preheader')}
      />
      <hr />
      <VariableList
        groups={isHtml ? codeGroups : variableGroups}
        hint={
          isHtml
            ? 'Clique para pôr no HTML, onde está o cursor, ou arraste.'
            : 'Arraste para um texto do e-mail ou para o assunto.'
        }
        onInsert={(isHtml ? codeEditor : textEditor) ? insert : undefined}
      />
    </div>
  )
}
