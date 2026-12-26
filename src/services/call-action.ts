import type { ActionResult } from '@/types/action.types'
import { ApiError, CONNECTION_ERROR } from './http-client'

export async function callAction<Data>(
  action: Promise<ActionResult<Data>>,
): Promise<Data> {
  const result = await action.catch(() => {
    throw new ApiError(CONNECTION_ERROR)
  })
  if (!result) throw new ApiError(CONNECTION_ERROR)
  if (!result.success) throw new ApiError(result.message, result.fields)
  return result.data
}
