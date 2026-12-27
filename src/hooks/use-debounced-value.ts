import { useEffect, useState } from 'react'

export function useDebouncedValue<T>(value: T, delayInMs: number) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayInMs)
    return () => clearTimeout(timer)
  }, [value, delayInMs])
  return settled
}
