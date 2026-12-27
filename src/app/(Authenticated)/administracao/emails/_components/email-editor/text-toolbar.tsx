import { type Editor, useEditorState } from '@tiptap/react'
import {
  AArrowDown,
  AArrowUp,
  Baseline,
  Bold,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  type LucideIcon,
  RemoveFormatting,
  Strikethrough,
  Underline,
} from 'lucide-react'
import { IconButton } from '@/components/ui/icon-button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'
import {
  EMAIL_FONTS,
  FONT_SIZES,
  HEADING_SIZES,
  TEXT_SIZE,
} from '@/constants/email-options.constants'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { cn } from '@/utils/cn'
import { ColorPicker } from './color-field'
import { LinkMenu } from './link-menu'
import { ALIGNMENTS } from './setting-fields'
import { VariableMenu } from './variable-menu'

const THEME_FONT = 'theme'
const NOTHING = {
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrike: false,
  isBullet: false,
  isOrdered: false,
  align: 'left',
  color: null as string | null,
  highlight: null as string | null,
  font: null as string | null,
  size: null as string | null,
  link: null as string | null,
}

const readState = (editor: Editor): typeof NOTHING => {
  const style = editor.getAttributes('textStyle')
  return {
    isBold: editor.isActive('bold'),
    isItalic: editor.isActive('italic'),
    isUnderline: editor.isActive('underline'),
    isStrike: editor.isActive('strike'),
    isBullet: editor.isActive('bulletList'),
    isOrdered: editor.isActive('orderedList'),
    align: editor.getAttributes('paragraph').textAlign ?? 'left',
    color: style.color ?? null,
    highlight: style.backgroundColor ?? null,
    font: style.fontFamily ?? null,
    size: style.fontSize ?? null,
    link: editor.getAttributes('link').href ?? null,
  }
}

interface ToggleProps {
  label: string
  Icon: LucideIcon
  isActive?: boolean
  isDisabled: boolean
  onClick: () => void
}

function Toggle({ label, Icon, isActive, isDisabled, onClick }: ToggleProps) {
  return (
    <IconButton
      label={label}
      Icon={Icon}
      aria-pressed={isActive}
      disabled={isDisabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn('size-7 rounded-md', isActive && 'bg-accent text-primary')}
    />
  )
}

const Divider = () => (
  <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-border" />
)

const SELECT_TRIGGER =
  'h-8 gap-1 rounded-md border-0 px-2 shadow-none hover:bg-accent dark:bg-transparent'

export function TextToolbar({ editor }: { editor: EmailEditorState }) {
  const { textEditor, selected, design, variableGroups } = editor
  const current = useEditorState({
    editor: textEditor,
    selector: ({ editor: active }) =>
      active && !active.isDestroyed ? readState(active) : null,
  })
  const isDisabled = !textEditor
  const state = (textEditor && current) || NOTHING
  const chain = () => textEditor!.chain().focus()
  const defaultSize =
    selected?.type === 'heading' ? HEADING_SIZES[selected.level] : TEXT_SIZE
  const size = state.size ? parseInt(state.size, 10) : defaultSize
  const fontKey =
    Object.entries(EMAIL_FONTS).find(
      ([, { family }]) => family === state.font,
    )?.[0] ?? THEME_FONT
  const setSize = (pixels: number) => chain().setFontSize(`${pixels}px`).run()
  const larger = FONT_SIZES.find((option) => option > size)
  const smaller = FONT_SIZES.findLast((option) => option < size)

  const changeFont = (key: string) => {
    if (key === THEME_FONT) chain().unsetFontFamily().run()
    else
      chain()
        .setFontFamily(EMAIL_FONTS[key as keyof typeof EMAIL_FONTS].family)
        .run()
  }

  return (
    <div
      role="toolbar"
      aria-label="Formatação do texto"
      className="flex flex-wrap items-center gap-0.5 rounded-xl border bg-card p-1.5 shadow-sm"
    >
      <Select value={fontKey} disabled={isDisabled} onValueChange={changeFont}>
        <SelectTrigger
          aria-label="Fonte"
          className={cn(SELECT_TRIGGER, 'w-28')}
        >
          <span
            className="truncate"
            style={{ fontFamily: state.font ?? undefined }}
          >
            {fontKey === THEME_FONT
              ? EMAIL_FONTS[design.theme.font].label
              : EMAIL_FONTS[fontKey as keyof typeof EMAIL_FONTS].label}
          </span>
        </SelectTrigger>
        <SelectContent onCloseAutoFocus={(event) => event.preventDefault()}>
          <SelectItem value={THEME_FONT}>Fonte do e-mail</SelectItem>
          {Object.entries(EMAIL_FONTS).map(([key, { label, family }]) => (
            <SelectItem key={key} value={key} style={{ fontFamily: family }}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Toggle
        label="Diminuir letra"
        Icon={AArrowDown}
        isDisabled={isDisabled || !smaller}
        onClick={() => setSize(smaller!)}
      />
      <Select
        value={String(size)}
        disabled={isDisabled}
        onValueChange={(value) => setSize(Number(value))}
      >
        <SelectTrigger
          aria-label="Tamanho da letra"
          className={cn(SELECT_TRIGGER, 'w-14')}
        >
          {size}
        </SelectTrigger>
        <SelectContent
          className="max-h-72"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          {FONT_SIZES.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Toggle
        label="Aumentar letra"
        Icon={AArrowUp}
        isDisabled={isDisabled || !larger}
        onClick={() => setSize(larger!)}
      />
      <Divider />
      <Toggle
        label="Negrito"
        Icon={Bold}
        isActive={state.isBold}
        isDisabled={isDisabled}
        onClick={() => chain().toggleBold().run()}
      />
      <Toggle
        label="Itálico"
        Icon={Italic}
        isActive={state.isItalic}
        isDisabled={isDisabled}
        onClick={() => chain().toggleItalic().run()}
      />
      <Toggle
        label="Sublinhado"
        Icon={Underline}
        isActive={state.isUnderline}
        isDisabled={isDisabled}
        onClick={() => chain().toggleUnderline().run()}
      />
      <Toggle
        label="Riscado"
        Icon={Strikethrough}
        isActive={state.isStrike}
        isDisabled={isDisabled}
        onClick={() => chain().toggleStrike().run()}
      />
      <ColorPicker
        label="Cor da letra"
        value={state.color}
        emptyLabel="Cor do e-mail"
        onChange={(color) =>
          color ? chain().setColor(color).run() : chain().unsetColor().run()
        }
      >
        <IconButton
          label="Cor da letra"
          disabled={isDisabled}
          className="size-7 rounded-md"
        >
          <Baseline style={{ color: state.color ?? undefined }} />
        </IconButton>
      </ColorPicker>
      <ColorPicker
        label="Marca-texto"
        value={state.highlight}
        emptyLabel="Sem marca-texto"
        onChange={(color) =>
          color
            ? chain().setBackgroundColor(color).run()
            : chain().unsetBackgroundColor().run()
        }
      >
        <IconButton
          label="Marca-texto"
          disabled={isDisabled}
          className="size-7 rounded-md"
        >
          <Highlighter style={{ color: state.highlight ?? undefined }} />
        </IconButton>
      </ColorPicker>
      <Divider />
      {ALIGNMENTS.map(({ value, label, Icon }) => (
        <Toggle
          key={value}
          label={`Alinhar ${label.toLowerCase()}`}
          Icon={Icon}
          isActive={!isDisabled && state.align === value}
          isDisabled={isDisabled}
          onClick={() => chain().setTextAlign(value).run()}
        />
      ))}
      <Toggle
        label="Lista"
        Icon={List}
        isActive={state.isBullet}
        isDisabled={isDisabled}
        onClick={() => chain().toggleBulletList().run()}
      />
      <Toggle
        label="Lista numerada"
        Icon={ListOrdered}
        isActive={state.isOrdered}
        isDisabled={isDisabled}
        onClick={() => chain().toggleOrderedList().run()}
      />
      <Divider />
      <LinkMenu
        key={state.link ?? ''}
        href={state.link}
        isDisabled={isDisabled}
        groups={variableGroups}
        onSave={(href) =>
          chain().extendMarkRange('link').setLink({ href }).run()
        }
        onRemove={() => chain().extendMarkRange('link').unsetLink().run()}
      />
      <VariableMenu
        groups={variableGroups}
        isDisabled={isDisabled}
        onInsert={(key) =>
          chain().insertContent({ type: 'variable', attrs: { key } }).run()
        }
      />
      <Toggle
        label="Limpar formatação"
        Icon={RemoveFormatting}
        isDisabled={isDisabled}
        onClick={() => chain().unsetAllMarks().run()}
      />
    </div>
  )
}
