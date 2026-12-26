const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

export function matchesWords(
  texts: (string | null | undefined)[],
  query: string,
) {
  const text = normalize(texts.filter(Boolean).join(' '))
  return normalize(query)
    .split(/\s+/)
    .every((word) => text.includes(word))
}
