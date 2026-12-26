import { PrismaPg } from '@prisma/adapter-pg'
import { type Prisma, PrismaClient } from '@prisma/client'
import { env } from '@/server/config/env'

export type DatabaseClient = Prisma.TransactionClient

const globalStore = globalThis as typeof globalThis & {
  portalPrisma?: PrismaClient
}

function createPrismaClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.databaseUrl }),
  })
}

export const getPrisma = () =>
  (globalStore.portalPrisma ??= createPrismaClient())
