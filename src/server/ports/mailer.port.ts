export interface InlineImage {
  id: string
  content: Uint8Array
  contentType: string
}

export interface EmailMessage {
  to: string
  cc?: string[]
  subject: string
  html: string
  images?: InlineImage[]
  idempotencyKey?: string
}

export interface Mailer {
  isConfigured: boolean
  send(message: EmailMessage): Promise<void>
}
