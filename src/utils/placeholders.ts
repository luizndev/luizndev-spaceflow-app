const PLACEHOLDER = /\{\{\s*([^{}]*?)\s*\}\}/g

export const toPlaceholder = (key: string) => `{{${key}}}`

export const readPlaceholder = (text: string) =>
  /^\{\{\s*([^{}]+?)\s*\}\}$/.exec(text.trim())?.[1]

export const findPlaceholders = (text: string) =>
  [...text.matchAll(PLACEHOLDER)].map(([, key]) => key)

export const fillPlaceholders = (
  text: string,
  getValue: (key: string) => string | undefined,
) =>
  text.replace(
    PLACEHOLDER,
    (placeholder, key: string) => getValue(key) ?? placeholder,
  )
