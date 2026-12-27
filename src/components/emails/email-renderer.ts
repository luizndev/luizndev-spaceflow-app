import type { ReactNode } from 'react'
import type { EmailTheme } from '@/schemas/email-template.schema'
import type { EmailAnswer, EmailValues } from '@/modules/emails/email-variables'
import { fillEmailText } from '@/modules/emails/email-variables'

export interface EmailRenderer {
  theme: EmailTheme
  answers: EmailAnswer[]
  answersPlaceholder?: string
  fill: (text: string) => string
  getValue: (key: string) => string
  getImageUrl: (src: string) => string
  renderVariable?: (key: string) => ReactNode
}

interface RendererOptions {
  theme: EmailTheme
  values: EmailValues
  answers: EmailAnswer[]
  getImageUrl: (src: string) => string
  renderVariable?: (key: string) => ReactNode
}

export const createEmailRenderer = ({
  values,
  ...options
}: RendererOptions): EmailRenderer => ({
  ...options,
  fill: (text) => fillEmailText(text, values),
  getValue: (key) => values[key] ?? '',
})
