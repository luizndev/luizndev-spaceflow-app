'use client'

import type { ReactNode } from 'react'
import type { ManagementOverview } from '@/server/use-cases/reservations/get-management-overview.use-case'
import { KpiStrip } from './kpi-strip'
import { getUsage } from '@/modules/reservations/day-schedule'
import { STATUS_LABELS } from '@/constants/reservation-status.constants'
import { useCampusClock } from '@/hooks/use-campus-clock'
import { useEveryMinute } from '@/hooks/use-every-minute'
import { useNavigation } from '@/hooks/use-navigation'
import { DayRuler } from './day-ruler'
import { UpcomingDays } from './upcoming-days'

interface ManagementDashboardProps {
  overview: ManagementOverview
  minutes: number
  children?: ReactNode
}

export function ManagementDashboard({
  overview,
  minutes,
  children,
}: ManagementDashboardProps) {
  const { today, day, forms, todayItems, dayItems, upcomingDays, pending } =
    overview
  const { refresh } = useNavigation()
  const clock = useCampusClock({ today, minutes })
  useEveryMinute(refresh)
  const { running, busySpaces } = getUsage(todayItems, forms, clock)
  const spaceCount = forms.reduce(
    (sum, { spaces, isActive }) => sum + (isActive ? spaces : 0),
    0,
  )
  const confirmedToday = todayItems.filter(
    ({ status }) => status === STATUS_LABELS.CONFIRMADO,
  ).length

  return (
    <>
      <KpiStrip
        items={[
          {
            label: 'Reservas hoje',
            value: todayItems.length,
            hint: `${confirmedToday} confirmadas`,
            image: 'total',
          },
          {
            label: 'Em andamento agora',
            value: running,
            hint: 'Confirmadas neste horário',
            image: 'confirmadas',
          },
          {
            label: 'Solicitações pendentes',
            value: pending,
            hint: 'Esperam uma decisão',
            image: 'aguardando',
          },
          {
            label: 'Espaços em uso',
            value: `${busySpaces}/${spaceCount}`,
            hint: 'Confirmados neste horário',
            image: 'concluidas',
          },
        ]}
      />
      {children}
      <DayRuler
        key={day}
        day={day}
        items={dayItems}
        forms={forms}
        clock={clock}
      />
      <UpcomingDays days={upcomingDays} />
    </>
  )
}
