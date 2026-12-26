import { entriesOf } from '@/lib/object'
import type { FormEditorState } from '@/hooks/use-form-editor'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { FORM_COLOR_CLASSES } from '@/components/reservations/form-colors'
import {
  InputField,
  SelectField,
  SwitchField,
  TextAreaField,
} from '@/components/reservations/form-field'
import {
  type FormColor,
  FORM_COLORS,
  LOCKS,
} from '@/domain/forms/form-options.constants'
import { cn } from '@/lib/utils'
import { toNumber, toSelectGroups } from './form-groups'
import { FormJsonEditor } from './form-json-editor'
import { PhotoPicker } from './photo-picker'
import { EDITOR_CARD } from './question-card'

const LOCK_GROUPS = toSelectGroups('Bloqueio', entriesOf(LOCKS))
const WIDE = 'sm:col-span-2'

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className={EDITOR_CARD}>
    <h2 className="mb-5 font-semibold tracking-[-0.01em]">{title}</h2>
    <div className="grid gap-5 sm:grid-cols-2">{children}</div>
  </section>
)

interface ColorPickerProps {
  value: FormColor
  onChange: (color: FormColor) => void
}

function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">Cor nas listas</legend>
      <div className="flex flex-wrap gap-3">
        {entriesOf(FORM_COLORS).map(([color, name]) => (
          <label
            key={color}
            title={name}
            className={cn(
              'size-8 cursor-pointer rounded-full ring-offset-2 ring-offset-card transition-shadow has-checked:ring-2 has-checked:ring-foreground/70 has-focus-visible:ring-2 has-focus-visible:ring-ring',
              FORM_COLOR_CLASSES[color],
            )}
          >
            <input
              type="radio"
              name="cor"
              aria-label={name}
              checked={color === value}
              onChange={() => onChange(color)}
              className="sr-only"
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function SettingsTab({ editor }: { editor: FormEditorState }) {
  const { form, definicao, isNew, update, setDefinition, updateDefinition } =
    editor

  return (
    <div className="flex flex-col gap-4">
      <Group title="Apresentação">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Foto do card</p>
          <PhotoPicker
            label="Trocar a foto do card"
            value={definicao.imagem}
            onChange={(imagem) => updateDefinition({ imagem })}
            className="aspect-video w-full max-w-60 rounded-lg"
          />
        </div>
        <ColorPicker
          value={definicao.cor}
          onChange={(cor) => updateDefinition({ cor })}
        />
        <InputField
          id="endereco"
          label="Endereço"
          help={`Fim do link do formulário: /solicitacoes/nova/${form.id || '...'}. Depois de salvo, não muda.`}
          value={form.id}
          disabled={!isNew}
          onChange={({ target }) => update({ id: target.value })}
        />
        <InputField
          id="ordem"
          label="Posição na tela"
          help="Ordem dos cards em Nova solicitação: o menor número vem primeiro."
          type="number"
          value={form.ordem ?? ''}
          onChange={({ target }) => update({ ordem: toNumber(target.value) })}
        />
      </Group>

      <Group title="Regras do pedido">
        <InputField
          id="prefixo"
          label="Prefixo do código"
          help="Começo do código de cada pedido. Com IT, os pedidos ficam IT-1, IT-2, IT-3..."
          placeholder="Ex.: IT"
          value={definicao.prefixo}
          onChange={({ target }) =>
            updateDefinition({ prefixo: target.value.toUpperCase() })
          }
        />
        <InputField
          id="antecedencia"
          label="Dias de antecedência"
          help="Mínimo de dias entre o pedido e a data da reserva."
          type="number"
          value={definicao.antecedenciaDias ?? ''}
          onChange={({ target }) =>
            updateDefinition({ antecedenciaDias: toNumber(target.value) })
          }
        />
        <SelectField
          id="bloqueio"
          label="Bloqueio do ambiente"
          help="Impede dois pedidos para o mesmo ambiente no mesmo dia ou turno."
          value={definicao.bloqueio}
          groups={LOCK_GROUPS}
          onChange={(bloqueio) => updateDefinition({ bloqueio })}
          fieldClassName={WIDE}
        />
        <SwitchField
          id="forum"
          label="Fórum por e-mail"
          help="A equipe recebe uma cópia de cada pedido por e-mail."
          checked={definicao.forumPorEmail}
          onChange={(forumPorEmail) => updateDefinition({ forumPorEmail })}
          className={WIDE}
        />
        <TextAreaField
          id="termos"
          label="Termo que o solicitante aceita"
          value={definicao.termos}
          onChange={({ target }) => updateDefinition({ termos: target.value })}
          fieldClassName={WIDE}
        />
      </Group>

      <details className={cn(EDITOR_CARD, 'group/json')}>
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-md font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          Editar em JSON
          <ChevronDown
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform group-open/json:rotate-180"
          />
        </summary>
        <div className="mt-5">
          <FormJsonEditor
            key={JSON.stringify(definicao)}
            definicao={definicao}
            onApply={setDefinition}
          />
        </div>
      </details>
    </div>
  )
}
