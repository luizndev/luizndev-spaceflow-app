import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PdfButtons } from './pdf-buttons'

interface SelectionBarProps {
  tokens: string[]
  total: number
  onSelectAll: () => void
  onClear: () => void
}

export function SelectionBar({
  tokens,
  total,
  onSelectAll,
  onClear,
}: SelectionBarProps) {
  if (tokens.length === 0) return null

  return (
    <div
      role="region"
      aria-label="Pedidos selecionados"
      className="sticky bottom-4 z-30 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-popover p-3 shadow-lg sm:pl-5"
    >
      <p role="status" className="text-sm font-medium tabular-nums">
        {tokens.length} {tokens.length === 1 ? 'selecionado' : 'selecionados'}
      </p>
      {tokens.length < total && (
        <Button type="button" variant="ghost" size="sm" onClick={onSelectAll}>
          Selecionar todos os {total}
        </Button>
      )}
      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <PdfButtons tokens={tokens} size="sm" />
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          <X /> Limpar
        </Button>
      </div>
    </div>
  )
}
