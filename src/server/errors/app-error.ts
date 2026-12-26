import type { FieldErrors } from '@/domain/validation/field-errors'

export class AppError extends Error {
  readonly status: number
  readonly fields?: FieldErrors

  constructor(status: number, message: string, fields?: FieldErrors) {
    super(message)
    this.name = this.constructor.name
    this.status = status
    this.fields = fields
  }
}

export class ValidationError extends AppError {
  constructor(fields: FieldErrors) {
    super(400, Object.values(fields)[0] ?? 'Dados inválidos', fields)
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message)
  }
}

export class RateLimitError extends AppError {
  readonly retryAfterInSeconds: number

  constructor(retryAfterInSeconds: number) {
    super(429, 'Muitas requisições seguidas. Espere um minuto e tente de novo.')
    this.retryAfterInSeconds = retryAfterInSeconds
  }
}
