export type KeyOf<T> = Extract<keyof T, string>

export const keysOf = <T extends object>(object: T) =>
  Object.keys(object) as [KeyOf<T>, ...KeyOf<T>[]]

export const isKeyOf = <T extends object>(
  object: T,
  key: string,
): key is KeyOf<T> => Object.hasOwn(object, key)

export type KeysOfType<T, Value> = {
  [Key in KeyOf<T>]: T[Key] extends Value ? Key : never
}[KeyOf<T>]

export const entriesOf = <T extends object>(object: T) =>
  Object.entries(object) as [KeyOf<T>, T[KeyOf<T>]][]
