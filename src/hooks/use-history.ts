import { useCallback, useReducer } from 'react'

const MAX_STEPS = 100
const SAME_EDIT_IN_MS = 1000

interface History<T> {
  past: T[]
  present: T
  future: T[]
  lastEdit: { key?: string; at: number }
}

type HistoryAction<T> =
  | { type: 'change'; update: (current: T) => T; key?: string; at: number }
  | { type: 'undo' }
  | { type: 'redo' }

const NO_EDIT = { at: 0 }

function reduce<T>(history: History<T>, action: HistoryAction<T>): History<T> {
  const { past, present, future, lastEdit } = history
  if (action.type === 'undo') {
    if (past.length === 0) return history
    return {
      past: past.slice(0, -1),
      present: past[past.length - 1],
      future: [present, ...future],
      lastEdit: NO_EDIT,
    }
  }
  if (action.type === 'redo') {
    if (future.length === 0) return history
    return {
      past: [...past, present],
      present: future[0],
      future: future.slice(1),
      lastEdit: NO_EDIT,
    }
  }
  const { update, key, at } = action
  const next = update(present)
  if (Object.is(next, present)) return history
  const isSameEdit =
    key !== undefined &&
    key === lastEdit.key &&
    at - lastEdit.at < SAME_EDIT_IN_MS
  return {
    past: isSameEdit ? past : [...past, present].slice(-MAX_STEPS),
    present: next,
    future: [],
    lastEdit: { key, at },
  }
}

export function useHistory<T>(initial: T) {
  const [{ past, present, future }, dispatch] = useReducer(reduce<T>, {
    past: [],
    present: initial,
    future: [],
    lastEdit: NO_EDIT,
  })
  const change = useCallback(
    (update: (current: T) => T, key?: string) =>
      dispatch({ type: 'change', update, key, at: Date.now() }),
    [],
  )
  return {
    value: present,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    change,
    undo: useCallback(() => dispatch({ type: 'undo' }), []),
    redo: useCallback(() => dispatch({ type: 'redo' }), []),
  }
}
