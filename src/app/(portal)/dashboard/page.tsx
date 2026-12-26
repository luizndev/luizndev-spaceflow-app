import type { UserAccess } from '@/domain/auth/user.types'
import { DashboardTabs } from '@/components/dashboard/dashboard-tabs'
import { ManagementDashboard } from '@/components/dashboard/management-dashboard'
import { PersonalDashboard } from '@/components/dashboard/personal-dashboard'
import { PageLayout } from '@/components/layout/page-layout'
import { NoticeBoard } from '@/components/notices/notice-board'
import { EmptyState } from '@/components/reservations/empty-state'
import { NewReservationButton } from '@/components/reservations/new-reservation-button'
import { canReview, isAdmin } from '@/domain/auth/permissions'
import { getMinutesNow } from '@/domain/reservations/day-schedule'
import { getFirstName } from '@/lib/names'
import { requirePageUser } from '@/server/auth/session'
import { container } from '@/server/container'

const MAX_NOTICES = 5

async function Board() {
  const [notices, isActive] = await Promise.all([
    container.notices.listActive(MAX_NOTICES),
    container.notices.isBoardActive(),
  ])
  if (!isActive || notices.length === 0) return null
  return (
    <section>
      <h2 className="mb-3 font-semibold">Mural de avisos</h2>
      <NoticeBoard notices={notices} />
    </section>
  )
}

interface ManagementProps {
  user: UserAccess
  day?: string
}

async function Management({ user, day }: ManagementProps) {
  const overview = await container.getManagementOverview(user, day)
  if (overview.forms.length === 0) {
    return (
      <>
        <EmptyState
          title="Nenhum formulário ligado ao seu acesso"
          description="Um administrador escolhe quais formulários você cuida em Administração > Permissões."
        />
        <Board />
      </>
    )
  }
  return (
    <ManagementDashboard overview={overview} minutes={getMinutesNow()}>
      <Board />
    </ManagementDashboard>
  )
}

interface DashboardPageProps {
  searchParams: Promise<{ visao?: string; dia?: string }>
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const [user, { visao, dia }] = await Promise.all([
    requirePageUser(),
    searchParams,
  ])
  const isReviewer = canReview(user)
  const isPersonal = !isReviewer || visao === 'minhas'
  const managementText = isAdmin(user)
    ? 'Veja o que acontece nos espaços e itens.'
    : 'Veja o que acontece nos formulários que você cuida.'

  return (
    <PageLayout
      breadcrumb="Início"
      title={`Olá, ${getFirstName(user.givenName || user.name)}`}
      description={
        isPersonal
          ? 'Veja como estão suas reservas de espaços e itens.'
          : managementText
      }
      actions={<NewReservationButton />}
    >
      {isReviewer && <DashboardTabs isPersonal={isPersonal} />}
      {isPersonal ? (
        <PersonalDashboard
          statistics={await container.getUserStatistics(user.id)}
        >
          <Board />
        </PersonalDashboard>
      ) : (
        <Management user={user} day={dia} />
      )}
    </PageLayout>
  )
}
