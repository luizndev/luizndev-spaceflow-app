import { FileDown, LoaderCircle, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useReservationPdf } from '@/hooks/use-reservation-pdf'

interface PdfButtonsProps {
  tokens: string[]
  size?: 'default' | 'sm'
}

export function PdfButtons({ tokens, size }: PdfButtonsProps) {
  const { pending, print, download } = useReservationPdf(tokens)
  const actions = [
    { id: 'imprimir', label: 'Imprimir', Icon: Printer, run: print },
    { id: 'baixar', label: 'Baixar PDF', Icon: FileDown, run: download },
  ]

  return actions.map(({ id, label, Icon, run }) => (
    <Button
      key={id}
      type="button"
      variant="outline"
      size={size}
      disabled={pending !== null}
      onClick={run}
    >
      {pending === id ? <LoaderCircle className="animate-spin" /> : <Icon />}{' '}
      {label}
    </Button>
  ))
}
