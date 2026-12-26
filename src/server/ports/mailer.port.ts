export interface EmailMessage {
  to: string
  cc?: string[]
  subject: string
  html: string
}

export interface Mailer {
  send(message: EmailMessage): Promise<void>
}
