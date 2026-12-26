import type { CampusClock } from '@/domain/reservations/reservation.types'
import { useEffect, useState } from 'react'
import { getMinutesNow } from '@/domain/reservations/day-schedule'
import { getToday } from '@/domain/reservations/reservation-dates'

const ONE_MINUTE = 60_000

export function useCampusClock(initial: CampusClock) {
  const [clock, setClock] = useState(initial)
  useEffect(() => {
    const timer = setInterval(
      () => setClock({ today: getToday(), minutes: getMinutesNow() }),
      ONE_MINUTE,
    )
    return () => clearInterval(timer)
  }, [])
  return clock
}
