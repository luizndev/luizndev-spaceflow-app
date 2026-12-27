import type { CampusClock } from '@/types/reservation.types'
import { useCallback, useEffect, useState } from 'react'
import { useEveryMinute } from '@/hooks/use-every-minute'
import { getMinutesNow } from '@/modules/reservations/day-schedule'
import { getToday } from '@/modules/reservations/reservation-dates'

export function useCampusClock(initial: CampusClock) {
  const [clock, setClock] = useState(initial)
  const update = useCallback(
    () => setClock({ today: getToday(), minutes: getMinutesNow() }),
    [],
  )
  useEffect(update, [update])
  useEveryMinute(update)
  return clock
}
