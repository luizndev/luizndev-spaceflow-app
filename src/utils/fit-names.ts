const MAX_NAMES = 2
const MAX_CHARACTERS = 34

export function fitNames(names: string[]) {
  const visible: string[] = []
  let characters = 0
  for (const name of names.slice(0, MAX_NAMES)) {
    characters += name.length
    if (visible.length > 0 && characters > MAX_CHARACTERS) break
    visible.push(name)
  }
  return { visible, hiddenCount: names.length - visible.length }
}
