import type { ReactNode } from 'react'
import type { ReservationStatistics } from '@/domain/reservations/reservation-statistics'
import { ArrowRight } from 'lucide-react'
import { Agenda } from '@/components/reservations/agenda'
import { EmptyState } from '@/components/reservations/empty-state'
import { KpiStrip } from '@/components/reservations/kpi-strip'
import { ReservationsTable } from '@/components/reservations/reservations-table'
import { TypeBreakdown } from '@/components/reservations/type-breakdown'
import { AppLink } from '@/components/ui/app-link'
import { groupByDay } from '@/domain/reservations/reservation-agenda'
import { getToday } from '@/domain/reservations/reservation-dates'

const MAX_LISTED = 5
const CARD = 'min-w-0 overflow-hidden rounded-xl border bg-card'

interface PersonalDashboardProps {
  statistics: ReservationStatistics
  children?: ReactNode
}

export function PersonalDashboard({
  statistics,
  children,
}: PersonalDashboardProps) {
  const {
    total,
    requestedThisMonth,
    awaiting,
    confirmed,
    completed,
    agenda,
    history,
    byType,
  } = statistics

  return (
    <>
      <KpiStrip
        items={[
          {
            label: 'Solicitações',
            value: total,
            hint: `${requestedThisMonth} neste mês`,
            image: 'total',
          },
          {
            label: 'Aguardando',
            value: awaiting,
            hint: 'Ainda vão acontecer',
            image: 'aguardando',
          },
          {
            label: 'Confirmadas',
            value: confirmed,
            hint: 'Ainda vão acontecer',
            image: 'confirmadas',
          },
          {
            label: 'Concluídas',
            value: completed,
            hint: 'Com data até hoje',
            image: 'concluidas',
          },
        ]}
      />
      {children}
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <section className={`${CARD} xl:col-span-2`}>
          <div className="flex items-center justify-between gap-4 p-5">
            <h2 className="text-lg font-semibold tracking-[-0.02em]">
              Próximas reservas
            </h2>
            <AppLink
              href="/solicitacoes"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Ver todas <ArrowRight className="size-4" />
            </AppLink>
          </div>
          {agenda.length > 0 ? (
            <Agenda
              days={groupByDay(agenda.slice(0, MAX_LISTED))}
              today={getToday()}
            />
          ) : (
            <div className="border-t">
              <EmptyState
                title="Nenhuma reserva marcada"
                description="Quando você fizer uma solicitação, ela aparece aqui."
              />
            </div>
          )}
        </section>

        <section className={`${CARD} p-5`}>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-[-0.02em]">
              Solicitações por tipo
            </h2>
            <span className="text-3xl leading-none tracking-[-0.035em] tabular-nums">
              {total}
            </span>
          </div>
          <TypeBreakdown items={byType} total={total} />
          <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">
            Conta todas as suas solicitações, incluindo as negadas e as já
            concluídas.
          </p>
        </section>
      </div>

      {history.length > 0 && (
        <section>
          <h2 className="mb-3 font-semibold">Últimas reservas</h2>
          <ReservationsTable reservations={history.slice(0, MAX_LISTED)} />
        </section>
      )}
    </>
  )
}
