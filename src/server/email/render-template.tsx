import { render } from 'react-email'
import { EmailDocument } from '@/components/emails/email-document'
import { createEmailRenderer } from '@/components/emails/email-renderer'
import type { EmailTemplate } from '@/schemas/email-template.schema'
import {
  type EmailAnswer,
  type EmailValues,
  fillEmailText,
} from '@/modules/emails/email-variables'

export type RenderableTemplate = Pick<
  EmailTemplate,
  'subject' | 'preheader' | 'design'
>

interface RenderOptions {
  values: EmailValues
  answers: EmailAnswer[]
  getImageUrl: (src: string) => string
}

const toSingleLine = (text: string) => text.replace(/\s+/g, ' ').trim()

export async function renderTemplate(
  { subject, preheader, design }: RenderableTemplate,
  { values, answers, getImageUrl }: RenderOptions,
) {
  const title = toSingleLine(fillEmailText(subject, values))
  const html = await render(
    <EmailDocument
      title={title}
      preheader={toSingleLine(fillEmailText(preheader, values))}
      design={design}
      renderer={createEmailRenderer({
        theme: design.theme,
        values,
        answers,
        getImageUrl,
      })}
    />,
  )
  return { subject: title, html }
}
