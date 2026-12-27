import { useState } from 'react'

export function useSelection(ids: string[]) {
  const [marked, setMarked] = useState(() => new Set<string>())
  const selected = ids.filter((id) => marked.has(id))

  function toggle(changed: string[], isSelected: boolean) {
    const next = new Set(marked)
    changed.forEach((id) => {
      if (isSelected) next.add(id)
      else next.delete(id)
    })
    setMarked(next)
  }

  return {
    selected,
    isSelected: (id: string) => marked.has(id),
    toggle,
    selectAll: () => toggle(ids, true),
    clear: () => setMarked(new Set()),
  }
}

export type Selection = ReturnType<typeof useSelection>
