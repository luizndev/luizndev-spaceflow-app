type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends (infer Item)[]
    ? DeepPartial<Item>[]
    : T extends object
      ? { [Key in keyof T]?: DeepPartial<T[Key]> }
      : T

export const partial = <T>(value: DeepPartial<T>) => value as T
