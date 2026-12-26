import { Monitor, Smartphone } from 'lucide-react'
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { EmailDevice, EmailPreview } from '@/hooks/use-email-editor'
import { ChoiceField } from './setting-fields'

export const DEVICES = [
  { value: 'desktop' as const, label: 'Computador', Icon: Monitor },
  { value: 'mobile' as const, label: 'Celular', Icon: Smartphone },
]

interface PreviewDialogProps {
  preview: EmailPreview
  onClose: () => void
}

export function PreviewDialog({
  preview: { subject, html },
  onClose,
}: PreviewDialogProps) {
  const [device, setDevice] = useState<EmailDevice>('desktop')

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="flex h-[92svh] flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{subject}</DialogTitle>
          <DialogDescription>
            Como chega na caixa de entrada, com dados de exemplo.
          </DialogDescription>
        </DialogHeader>
        <ChoiceField
          label="Ver no"
          value={device}
          options={DEVICES}
          onChange={setDevice}
        />
        <iframe
          title="Prévia do e-mail"
          srcDoc={html}
          sandbox="allow-same-origin"
          className="mx-auto min-h-0 w-full flex-1 rounded-lg border bg-white transition-[max-width] duration-300"
          style={{ maxWidth: device === 'mobile' ? 390 : '100%' }}
        />
      </DialogContent>
    </Dialog>
  )
}
