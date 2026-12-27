import { ImagePlus } from 'lucide-react'
import dynamic from 'next/dynamic'
import { PhotoPicker } from '@/components/forms/photo-picker'
import { Button } from '@/components/ui/button'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { getPhotoUrl } from '@/modules/forms/form-photos'
import { toPlaceholder } from '@/utils/placeholders'
import { VariableMenu } from './variable-menu'

const CodeArea = dynamic(() => import('./code-area'), {
  ssr: false,
  loading: () => (
    <p className="p-5 text-sm text-muted-foreground">Abrindo o editor...</p>
  ),
})

const toImage = (photo: string) =>
  `<img src="${getPhotoUrl(photo)}" alt="" width="200" style="display:block;max-width:100%;height:auto;border:0" />`

export function HtmlEditor({ editor }: { editor: EmailEditorState }) {
  const { template, codeEditor, codeGroups, update } = editor

  return (
    <section
      aria-label="Código do e-mail"
      className="flex h-[70svh] min-w-0 flex-col overflow-hidden rounded-xl border bg-card lg:sticky lg:top-20 lg:h-[calc(100svh-6rem)]"
    >
      <div className="flex flex-wrap items-center gap-2 border-b p-2">
        <PhotoPicker
          label="Inserir imagem"
          onChange={(photo) => codeEditor?.insert(toImage(photo))}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!codeEditor}
            >
              <ImagePlus /> Imagem ou GIF
            </Button>
          }
        />
        <VariableMenu
          groups={codeGroups}
          onInsert={(key) => codeEditor?.insert(toPlaceholder(key))}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!codeEditor}
            >
              <span aria-hidden="true" className="font-mono text-xs">
                {'{{ }}'}
              </span>
              Inserir dado
            </Button>
          }
        />
        <p className="ml-auto pr-2 text-xs text-muted-foreground max-xl:hidden">
          Digite {'{{'} para ver os dados
        </p>
      </div>
      <div className="min-h-0 flex-1">
        <CodeArea
          label="HTML do e-mail"
          value={template.html ?? ''}
          groups={codeGroups}
          onChange={(html) => update({ html }, 'html')}
          onReady={editor.setCodeEditor}
        />
      </div>
    </section>
  )
}
