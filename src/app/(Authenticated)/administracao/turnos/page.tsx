import { ShiftManager } from './_components/shift-manager'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function ShiftsPage() {
  await requirePageAdmin()
  const shifts = await container.shifts.listAll()

  return (
    <PageLayout
      title="Turnos"
      description="Os horários que dá para reservar. Valem para todos os formulários."
    >
      <ShiftManager shifts={shifts} />
    </PageLayout>
  )
}
