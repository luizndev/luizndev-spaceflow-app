import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'
import { PageLayout } from '@/components/layout/page-layout'
import { DynamicForm } from './_components/dynamic-form'
import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'
import { requirePageUser } from '@/server/auth/session'
import { container } from '@/server/container'

const PARENTS = [
  { label: 'Solicitações', href: '/solicitacoes' },
  { label: 'Nova solicitação', href: '/solicitacoes/nova' },
]

interface ReservationFormPageProps {
  params: Promise<{ type: string }>
}

export default async function ReservationFormPage({
  params,
}: ReservationFormPageProps) {
  const user = await requirePageUser()
  const form = await container.findOpenForm((await params).type)
  if (!form) notFound()

  return (
    <PageLayout
      parents={PARENTS}
      title={form.name}
      description={form.description}
      actions={
        <Button asChild variant="outline">
          <AppLink href="/solicitacoes/nova">
            <ArrowLeft /> Trocar tipo
          </AppLink>
        </Button>
      }
    >
      <DynamicForm reservationForm={form} user={user} />
    </PageLayout>
  )
}
