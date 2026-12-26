import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

interface RowActionsProps {
  name: string
  isLoading: boolean
  onEdit: () => void
  onDelete: () => Promise<boolean>
}

export function RowActions({
  name,
  isLoading,
  onEdit,
  onDelete,
}: RowActionsProps) {
  return (
    <div className="flex justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Editar ${name}`}
        onClick={onEdit}
      >
        <Pencil />
      </Button>
      <ConfirmDialog
        trigger={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Excluir ${name}`}
          >
            <Trash2 />
          </Button>
        }
        title={`Excluir "${name}"?`}
        description="Não dá para desfazer. Para só esconder, desative."
        confirmLabel="Excluir"
        isLoading={isLoading}
        onConfirm={onDelete}
      />
    </div>
  )
}
