import { Plus, Trash2 } from 'lucide-react'
import { InputField, SwitchField } from '@/components/forms/form-field'
import { PhotoPicker } from '@/components/forms/photo-picker'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { BLOCK_LABELS } from '@/constants/email-options.constants'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import type { EmailBlock, EmailBlockOf } from '@/schemas/email-template.schema'
import type { VariableGroup } from '@/modules/emails/email-variables'
import { BLOCK_ICONS } from './block-icons'
import { ColorField } from './color-field'
import { completeLink, onlyLinks } from './link-menu'
import { ALIGNMENTS, ChoiceField, RangeField } from './setting-fields'
import { VariableInput } from './variable-input'

interface SettingsProps<Type extends EmailBlock['type']> {
  block: EmailBlockOf<Type>
  groups: VariableGroup[]
  onChange: (changes: Partial<EmailBlockOf<Type>>) => void
}

const HEADING_LEVELS = [
  { value: 1 as const, label: 'Grande' },
  { value: 2 as const, label: 'Médio' },
  { value: 3 as const, label: 'Pequeno' },
]

function LinkInput({
  id,
  label = 'Link',
  value,
  groups,
  onChange,
}: {
  id: string
  label?: string
  value: string
  groups: VariableGroup[]
  onChange: (value: string) => void
}) {
  return (
    <div onBlur={() => onChange(completeLink(value.trim()))}>
      <VariableInput
        id={id}
        label={label}
        placeholder="https://"
        value={value}
        groups={onlyLinks(groups)}
        onChange={onChange}
      />
    </div>
  )
}

function ButtonSettings({ block, groups, onChange }: SettingsProps<'button'>) {
  return (
    <>
      <VariableInput
        id="texto-do-botao"
        label="Texto"
        value={block.label}
        groups={groups}
        onChange={(label) => onChange({ label })}
      />
      <LinkInput
        id="link-do-botao"
        value={block.href}
        groups={groups}
        onChange={(href) => onChange({ href })}
      />
      <ColorField
        label="Cor do botão"
        value={block.color}
        onChange={(color) => color && onChange({ color })}
      />
      <ColorField
        label="Cor do texto"
        value={block.textColor}
        onChange={(textColor) => textColor && onChange({ textColor })}
      />
      <RangeField
        label="Cantos arredondados"
        max={40}
        value={block.radius}
        onChange={(radius) => onChange({ radius })}
      />
      <ChoiceField
        label="Posição"
        value={block.align}
        options={ALIGNMENTS}
        onChange={(align) => onChange({ align })}
      />
      <SwitchField
        id="botao-largo"
        label="Largura toda"
        checked={block.isFullWidth}
        onChange={(isFullWidth) => onChange({ isFullWidth })}
      />
    </>
  )
}

function ImageSettings({ block, groups, onChange }: SettingsProps<'image'>) {
  const isExternal = block.src.startsWith('https://')
  return (
    <>
      <div className="flex items-center gap-3">
        <PhotoPicker
          label="Trocar imagem"
          value={isExternal ? undefined : block.src}
          onChange={(src) => onChange({ src })}
          className="h-20 w-28"
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Clique para trocar. Prefira JPG ou PNG: o Outlook do Windows não
          mostra WebP.
        </p>
      </div>
      <InputField
        id="endereco-da-imagem"
        label="Ou use o endereço de uma imagem"
        placeholder="https://"
        value={isExternal ? block.src : ''}
        onChange={({ target: { value } }) =>
          onChange({ src: value ? completeLink(value.trim()) : 'sala' })
        }
      />
      <VariableInput
        id="descricao-da-imagem"
        label="Descrição"
        help="Aparece quando a imagem não carrega e é lida por leitores de tela."
        value={block.alt}
        groups={groups}
        onChange={(alt) => onChange({ alt })}
      />
      <LinkInput
        id="link-da-imagem"
        label="Link ao clicar"
        value={block.href}
        groups={groups}
        onChange={(href) => onChange({ href })}
      />
      <RangeField
        label="Largura"
        min={10}
        max={100}
        step={5}
        unit="%"
        value={block.width}
        onChange={(width) => onChange({ width })}
      />
      <RangeField
        label="Cantos arredondados"
        max={40}
        value={block.radius}
        onChange={(radius) => onChange({ radius })}
      />
      <ChoiceField
        label="Posição"
        value={block.align}
        options={ALIGNMENTS}
        onChange={(align) => onChange({ align })}
      />
    </>
  )
}

function HighlightSettings({
  block,
  groups,
  onChange,
}: SettingsProps<'highlight'>) {
  return (
    <>
      <VariableInput
        id="titulo-do-destaque"
        label="Texto pequeno"
        value={block.label}
        groups={groups}
        onChange={(label) => onChange({ label })}
      />
      <VariableInput
        id="texto-do-destaque"
        label="Texto grande"
        value={block.value}
        groups={groups}
        onChange={(value) => onChange({ value })}
      />
      <ColorField
        label="Cor da caixa"
        value={block.color}
        onChange={(color) => color && onChange({ color })}
      />
      <ColorField
        label="Cor do texto"
        value={block.textColor}
        onChange={(textColor) => textColor && onChange({ textColor })}
      />
      <RangeField
        label="Cantos arredondados"
        max={40}
        value={block.radius}
        onChange={(radius) => onChange({ radius })}
      />
      <ChoiceField
        label="Alinhamento"
        value={block.align}
        options={ALIGNMENTS}
        onChange={(align) => onChange({ align })}
      />
    </>
  )
}

const MAX_LINKS = 6

function LinksSettings({ block, groups, onChange }: SettingsProps<'links'>) {
  const { items } = block
  const changeItem = (
    index: number,
    changes: Partial<(typeof items)[number]>,
  ) =>
    onChange({
      items: items.map((item, position) =>
        position === index ? { ...item, ...changes } : item,
      ),
    })
  return (
    <>
      {items.map((item, index) => (
        <fieldset
          key={index}
          className="flex flex-col gap-3 rounded-lg border p-3"
        >
          <legend className="sr-only">Link {index + 1}</legend>
          <div className="flex items-end gap-2">
            <InputField
              id={`nome-do-link-${index}`}
              label="Nome"
              value={item.label}
              onChange={({ target }) =>
                changeItem(index, { label: target.value })
              }
              fieldClassName="flex-1"
            />
            <IconButton
              label={`Excluir link ${index + 1}`}
              Icon={Trash2}
              disabled={items.length === 1}
              onClick={() => onChange({ items: items.toSpliced(index, 1) })}
            />
          </div>
          <LinkInput
            id={`endereco-do-link-${index}`}
            value={item.href}
            groups={groups}
            onChange={(href) => changeItem(index, { href })}
          />
        </fieldset>
      ))}
      {items.length < MAX_LINKS && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange({ items: [...items, { label: '', href: '' }] })
          }
        >
          <Plus /> Adicionar link
        </Button>
      )}
      <ColorField
        label="Cor"
        value={block.color}
        onChange={(color) => color && onChange({ color })}
      />
      <ChoiceField
        label="Alinhamento"
        value={block.align}
        options={ALIGNMENTS}
        onChange={(align) => onChange({ align })}
      />
    </>
  )
}

const TEXT_HINT =
  'Clique no texto para escrever. A fonte, o tamanho e as cores ficam na barra acima do e-mail.'

function TypeSettings({
  block,
  groups,
  onChange,
}: {
  block: EmailBlock
  groups: VariableGroup[]
  onChange: (changes: object) => void
}) {
  switch (block.type) {
    case 'heading':
      return (
        <>
          <p className="text-sm text-muted-foreground">{TEXT_HINT}</p>
          <ChoiceField
            label="Tamanho"
            value={block.level}
            options={HEADING_LEVELS}
            onChange={(level) => onChange({ level })}
          />
        </>
      )
    case 'text':
    case 'columns':
      return <p className="text-sm text-muted-foreground">{TEXT_HINT}</p>
    case 'button':
      return <ButtonSettings {...{ block, groups, onChange }} />
    case 'image':
      return <ImageSettings {...{ block, groups, onChange }} />
    case 'highlight':
      return <HighlightSettings {...{ block, groups, onChange }} />
    case 'links':
      return <LinksSettings {...{ block, groups, onChange }} />
    case 'answers':
      return (
        <>
          <p className="text-sm text-muted-foreground">
            Mostra todas as perguntas e respostas do pedido, uma por linha.
          </p>
          <ColorField
            label="Cor das perguntas"
            value={block.labelColor}
            onChange={(labelColor) => labelColor && onChange({ labelColor })}
          />
        </>
      )
    case 'divider':
      return (
        <>
          <ColorField
            label="Cor"
            value={block.color}
            onChange={(color) => color && onChange({ color })}
          />
          <RangeField
            label="Grossura"
            min={1}
            max={10}
            step={1}
            value={block.thickness}
            onChange={(thickness) => onChange({ thickness })}
          />
        </>
      )
    case 'spacer':
      return (
        <RangeField
          label="Altura"
          min={4}
          max={160}
          step={4}
          value={block.height}
          onChange={(height) => onChange({ height })}
        />
      )
  }
}

export function BlockSettings({ editor }: { editor: EmailEditorState }) {
  const { selected, updateBlock, variableGroups } = editor
  if (!selected)
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Clique num bloco do e-mail para mudar cores, espaços e links.
      </p>
    )
  const { id, type, background, paddingX, paddingY } = selected
  const Icon = BLOCK_ICONS[type]
  const change = (changes: object) => updateBlock(id, changes)

  return (
    <div className="flex flex-col gap-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Icon aria-hidden="true" className="size-4 text-primary" />
        {BLOCK_LABELS[type]}
      </h2>
      <TypeSettings
        block={selected}
        groups={variableGroups}
        onChange={change}
      />
      <hr />
      <ColorField
        label="Fundo do bloco"
        value={background}
        emptyLabel="Sem fundo"
        onChange={(color) => change({ background: color })}
      />
      <RangeField
        label="Espaço em cima e embaixo"
        max={80}
        value={paddingY}
        onChange={(value) => change({ paddingY: value })}
      />
      <RangeField
        label="Espaço dos lados"
        max={80}
        value={paddingX}
        onChange={(value) => change({ paddingX: value })}
      />
    </div>
  )
}
