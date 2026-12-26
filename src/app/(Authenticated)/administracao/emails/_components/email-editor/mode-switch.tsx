import { Blocks, CodeXml } from 'lucide-react'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { EmailEditorState } from '@/hooks/use-email-editor'

const OPTION =
  'flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 aria-pressed:bg-accent aria-pressed:text-foreground [&_svg]:size-4'

export function ModeSwitch({ editor }: { editor: EmailEditorState }) {
  const { isHtml, isBusy, openHtml, openBlocks } = editor
  const blocks = (
    <button
      type="button"
      aria-pressed={!isHtml}
      disabled={isBusy}
      className={OPTION}
    >
      <Blocks aria-hidden="true" /> Blocos
    </button>
  )

  return (
    <div
      role="group"
      aria-label="Modo de edição"
      className="flex rounded-lg border p-0.5"
    >
      {isHtml ? (
        <ConfirmDialog
          trigger={blocks}
          title="Voltar para os blocos?"
          description="O e-mail volta para a última versão montada com blocos. O que você mudou no HTML sai, mas dá para desfazer."
          confirmLabel="Voltar para os blocos"
          isLoading={isBusy}
          onConfirm={openBlocks}
        />
      ) : (
        blocks
      )}
      <button
        type="button"
        aria-pressed={isHtml}
        disabled={isBusy}
        onClick={() => !isHtml && openHtml()}
        className={OPTION}
      >
        <CodeXml aria-hidden="true" /> HTML
      </button>
    </div>
  )
}
