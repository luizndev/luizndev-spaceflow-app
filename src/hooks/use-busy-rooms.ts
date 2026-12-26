import type { BusyRoom } from '@/domain/reservations/reservation.types'
import { useEffect, useState } from 'react'
import { fetchBusyRooms } from '@/services/reservation.service'

export function useBusyRooms(formId: string, date: string) {
  const [result, setResult] = useState<{ date: string; rooms: BusyRoom[] }>({
    date: '',
    rooms: [],
  })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!date) return undefined
    let isCurrent = true
    fetchBusyRooms(formId, date)
      .then((rooms) => {
        if (isCurrent) setResult({ date, rooms })
      })
      .catch(() => {})
    return () => {
      isCurrent = false
    }
  }, [formId, date, version])

  return {
    busyRooms: result.date === date ? result.rooms : [],
    refresh: () => setVersion((current) => current + 1),
  }
}
