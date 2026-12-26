import type { Prisma } from '@prisma/client'

export const fromJson = <T>(value: Prisma.JsonValue) => value as unknown as T
export const toJson = (value: unknown) => value as Prisma.InputJsonValue
