import { useEffect } from 'react'

const ONE_MINUTE = 60_000

export function useEveryMinute(callback: () => void) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const runIfVisible = () => {
      if (!document.hidden) callback()
    }
    const schedule = () => {
      timer = setTimeout(
        () => {
          runIfVisible()
          schedule()
        },
        ONE_MINUTE - (Date.now() % ONE_MINUTE),
      )
    }
    schedule()
    document.addEventListener('visibilitychange', runIfVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', runIfVisible)
    }
  }, [callback])
}
