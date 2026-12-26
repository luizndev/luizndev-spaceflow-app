import { act, renderHook } from '@testing-library/react'
import { useCampusClock } from '@/hooks/use-campus-clock'
import { useEveryMinute } from '@/hooks/use-every-minute'

const setHidden = (isHidden: boolean) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(isHidden)
  document.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-26T16:01:40Z'))
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('acerta a hora ao abrir e vira junto com o minuto, sem trocar de tela', () => {
  const { result } = renderHook(() =>
    useCampusClock({ today: '2026-12-25', minutes: 0 }),
  )
  expect(result.current).toEqual({ today: '2026-12-26', minutes: 781 })
  act(() => void vi.advanceTimersByTime(20_000))
  expect(result.current.minutes).toBe(782)
  act(() => void vi.advanceTimersByTime(60_000))
  expect(result.current.minutes).toBe(783)
})

it('com a aba escondida espera, e atualiza na volta', () => {
  const callback = vi.fn()
  const { unmount } = renderHook(() => useEveryMinute(callback))
  setHidden(true)
  vi.advanceTimersByTime(180_000)
  expect(callback).not.toHaveBeenCalled()
  setHidden(false)
  expect(callback).toHaveBeenCalledOnce()
  unmount()
  vi.advanceTimersByTime(180_000)
  expect(callback).toHaveBeenCalledOnce()
})
