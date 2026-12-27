import type { EmailTrigger } from '@/constants/email-triggers.constants'
import type { Role } from '@/constants/roles.constants'
import type { EmailAnswer, EmailValues } from '@/modules/emails/email-variables'
import type { Person } from '@/types/user.types'

export interface EmailRecipient extends Person {
  givenName?: string | null
  jobTitle?: string | null
  role?: Role
}

export interface EmailEvent {
  trigger: EmailTrigger
  to: EmailRecipient | { editorsOf: string }
  values?: EmailValues
  answers?: EmailAnswer[]
  formId?: string
  cc?: string[]
}

export type NotifyByEmail = (event: EmailEvent) => void
