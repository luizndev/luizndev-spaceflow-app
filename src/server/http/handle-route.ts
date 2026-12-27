import type { RateLimitName } from '@/server/security/rate-limiter'
import { guardRequest } from '@/server/security/request-guard'
import { AppError, RateLimitError } from '@/server/errors/app-error'

function toResponse(error: unknown) {
  if (error instanceof AppError) {
    return Response.json(
      { message: error.message, fields: error.fields },
      {
        status: error.status,
        ...(error instanceof RateLimitError && {
          headers: { 'Retry-After': String(error.retryAfterInSeconds) },
        }),
      },
    )
  }
  console.error(error)
  return Response.json({ message: 'Erro interno do servidor' }, { status: 500 })
}

export interface RouteContext<Params = Record<string, never>> {
  params: Promise<Params>
}

type RouteHandler<Params> = (
  request: Request,
  context: RouteContext<Params>,
) => Promise<Response>

interface RouteOptions {
  limit?: RateLimitName
}

export function handleRoute<Params = Record<string, never>>(
  handler: RouteHandler<Params>,
  { limit }: RouteOptions = {},
): RouteHandler<Params> {
  return async (request, context) => {
    try {
      await guardRequest(request, limit)
      return await handler(request, context)
    } catch (error) {
      return toResponse(error)
    }
  }
}
