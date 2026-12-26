import { Plus } from 'lucide-react'
import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'

export function NewReservationButton() {
  return (
    <Button asChild>
      <AppLink href="/solicitacoes/nova">
        <Plus /> Nova solicitação
      </AppLink>
    </Button>
  )
}
