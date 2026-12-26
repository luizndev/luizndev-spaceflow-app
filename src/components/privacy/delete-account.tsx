'use client'

import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/admin/confirm-dialog'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errors'
import { deleteAccount } from '@/services/profile.service'

export function DeleteAccount() {
  const [isLoading, setIsLoading] = useState(false)

  async function handleDelete() {
    setIsLoading(true)
    try {
      await deleteAccount()
      window.location.assign('/login')
      return true
    } catch (error) {
      toast.error(getErrorMessage(error))
      setIsLoading(false)
      return false
    }
  }

  return (
    <ConfirmDialog
      trigger={
        <Button type="button" variant="outline" className="text-destructive">
          <Trash2 /> Excluir minha conta
        </Button>
      }
      title="Excluir sua conta?"
      description="Sua foto, seus dados e todos os seus pedidos são apagados, inclusive as reservas confirmadas, e os espaços ficam livres. Não dá para desfazer."
      confirmLabel="Excluir a conta"
      isLoading={isLoading}
      onConfirm={handleDelete}
    />
  )
}
