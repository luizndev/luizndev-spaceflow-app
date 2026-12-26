import { Eye, Redo2, Send, Undo2 } from 'lucide-react'
import { SwitchField } from '@/components/forms/form-field'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { Input } from '@/components/ui/input'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { ModeSwitch } from './mode-switch'
import { DEVICES } from './preview-dialog'

export function EditorBar({ editor }: { editor: EmailEditorState }) {
  const { template, update, device, setDevice, isBusy, isDirty } = editor
  return (
    <div className="sticky top-0 z-40 -mt-4 flex flex-wrap items-center gap-1 border-b bg-background py-2">
      <Input
        aria-label="Nome do template"
        placeholder="Nome do template"
        value={template.name}
        onChange={({ target }) => update({ name: target.value }, 'name')}
        className="mr-2 h-9 w-full border-transparent px-2 font-semibold shadow-none hover:border-input sm:w-40 xl:w-44 2xl:w-64"
      />
      <ModeSwitch editor={editor} />
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
      <IconButton
        label="Desfazer"
        Icon={Undo2}
        disabled={!editor.canUndo}
        onClick={editor.undo}
      />
      <IconButton
        label="Refazer"
        Icon={Redo2}
        disabled={!editor.canRedo}
        onClick={editor.redo}
      />
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
      {DEVICES.map(({ value, label, Icon }) => (
        <IconButton
          key={value}
          label={`Editar no tamanho de ${label.toLowerCase()}`}
          Icon={Icon}
          aria-pressed={device === value}
          onClick={() => setDevice(value)}
          className="aria-pressed:bg-accent aria-pressed:text-primary"
        />
      ))}
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <span
          role="status"
          className="hidden text-xs text-muted-foreground 2xl:inline"
        >
          {isDirty && 'Alterações não salvas'}
        </span>
        <SwitchField
          id="template-ativo"
          label="Ativo"
          checked={template.isActive}
          onChange={(isActive) => update({ isActive })}
          className="gap-2 border-0 px-2 py-0"
        />
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={editor.showPreview}
        >
          <Eye /> Visualizar
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={editor.sendTest}
        >
          <Send /> Enviar teste
        </Button>
        <Button
          type="button"
          className="px-5"
          disabled={isBusy}
          onClick={editor.save}
        >
          Salvar
        </Button>
      </div>
    </div>
  )
}
