import { headers } from 'next/headers'
import { requireApiAdmin, requireApiUser } from '@/server/auth/session'
import { AppError } from '@/server/errors/app-error'
import { guardRequest } from '@/server/security/request-guard'
import type { ActionFailure, ActionResult } from '@/types/action.types'
import type { SessionUser } from '@/types/user.types'

function toFailure(error: unknown): ActionFailure {
  if (error instanceof AppError)
    return { success: false, message: error.message, fields: error.fields }
  console.error(error)
  return { success: false, message: 'Erro interno do servidor' }
}

async function run<Data>(
  work: () => Promise<Data>,
): Promise<ActionResult<Data>> {
  try {
    await guardRequest({ method: 'POST', headers: await headers() })
    return { success: true, data: await work() }
  } catch (error) {
    return toFailure(error)
  }
}

export const runAction = <Data>(work: () => Promise<Data>) => run(work)

export const runUserAction = <Data>(
  work: (user: SessionUser) => Promise<Data>,
) => run(async () => work(await requireApiUser()))

export const runAdminAction = <Data>(
  work: (admin: SessionUser) => Promise<Data>,
) => run(async () => work(await requireApiAdmin()))
