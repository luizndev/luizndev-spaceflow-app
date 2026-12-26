import type { FormEvent, ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SubmitButton } from '@/components/ui/submit-button'

interface AdminDialogProps {
  title: string
  description: string
  form: {
    isLoading: boolean
    handleSubmit: (event: FormEvent<HTMLFormElement>) => void
  }
  onClose: () => void
  children: ReactNode
}

export function AdminDialog({
  title,
  description,
  form,
  onClose,
  children,
}: AdminDialogProps) {
  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen && !form.isLoading) onClose()
      }}
    >
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={form.handleSubmit}
          className="grid gap-4 sm:grid-cols-2"
        >
          {children}
          <SubmitButton
            isLoading={form.isLoading}
            className="h-10 sm:col-span-2"
          >
            Salvar
          </SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  )
}
