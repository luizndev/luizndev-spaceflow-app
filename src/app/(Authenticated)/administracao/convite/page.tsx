import { InviteEditor } from './_components/invite-editor'
import { InviteProblems } from './_components/invite-problems'
import { InviteSetup } from './_components/invite-setup'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { env } from '@/server/config/env'
import { container } from '@/server/container'

export default async function InvitePage() {
  await requirePageAdmin()
  const [invite, problems] = await Promise.all([
    container.calendarEvents.getTemplate(),
    container.calendarEvents.listProblems(),
  ])

  return (
    <PageLayout
      title="Convite da agenda"
      description="Ao confirmar uma reserva, o evento entra na agenda do Teams e do Outlook de quem pediu."
    >
      <InviteSetup missing={env.calendar.missing} />
      <InviteEditor invite={invite} />
      <InviteProblems problems={problems} />
    </PageLayout>
  )
}
