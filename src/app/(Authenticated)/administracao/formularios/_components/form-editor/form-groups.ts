export const toSelectGroups = <Value extends string>(
  label: string,
  entries: (readonly [Value, string])[],
) => [
  { label, options: entries.map(([value, name]) => ({ value, label: name })) },
]

export const SHOWN_ON_HOVER =
  'opacity-0 group-focus-within/option:opacity-100 group-hover/option:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100'

export const toNumber = (text: string) =>
  text === '' ? undefined : Number(text)
