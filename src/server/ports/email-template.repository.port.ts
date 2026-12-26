import type { EmailTrigger } from '@/constants/email-triggers.constants'
import type { EmailTemplate } from '@/schemas/email-template.schema'

export interface SavedEmailTemplate extends EmailTemplate {
  id: string
  sentCount: number
  lastSentAt: Date | null
  lastError: string
  updatedAt: Date
}

export interface EmailTemplateRepository {
  listAll(): Promise<SavedEmailTemplate[]>
  listActive(trigger: EmailTrigger): Promise<SavedEmailTemplate[]>
  findById(id: string): Promise<SavedEmailTemplate | null>
  create(template: EmailTemplate): Promise<{ id: string }>
  update(id: string, template: Partial<EmailTemplate>): Promise<unknown>
  delete(id: string): Promise<unknown>
  markSent(id: string): Promise<unknown>
  markFailed(id: string, error: string): Promise<unknown>
}
