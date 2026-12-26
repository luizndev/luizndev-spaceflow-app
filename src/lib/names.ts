const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()

export function getFirstName(name: string) {
  const [first = ''] = name.trim().split(/\s+/)
  return first === first.toUpperCase() ? capitalize(first) : first
}

export function getInitials(name: string) {
  const words = name.trim().split(/\s+/)
  const last = words.length > 1 ? (words.at(-1) ?? '') : ''
  return `${words[0].charAt(0)}${last.charAt(0)}`.toUpperCase()
}
