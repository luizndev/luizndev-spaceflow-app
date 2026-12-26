import { act, renderHook } from '@testing-library/react'
import { useHistory } from '@/hooks/use-history'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

it('desfaz e refaz, juntando o que foi digitado de uma vez', () => {
  const { result } = renderHook(() => useHistory('a'))
  const change = (value: string, key?: string) =>
    act(() => result.current.change(() => value, key))

  change('ab', 'nome')
  change('abc', 'nome')
  act(() => vi.advanceTimersByTime(2000))
  change('abcd', 'nome')
  act(() => result.current.undo())
  expect(result.current.value).toBe('abc')
  act(() => result.current.undo())
  expect(result.current.value).toBe('a')
  expect(result.current.canUndo).toBe(false)
  act(() => result.current.undo())
  act(() => result.current.redo())
  expect(result.current.value).toBe('abc')
  change('novo')
  expect(result.current.canRedo).toBe(false)
  act(() => result.current.redo())
  change('novo')
  act(() => result.current.undo())
  expect(result.current.value).toBe('abc')
})
