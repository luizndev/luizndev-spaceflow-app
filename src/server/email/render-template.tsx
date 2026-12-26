import { render } from 'react-email'
import { EmailDocument } from '@/components/emails/email-document'
import { createEmailRenderer } from '@/components/emails/email-renderer'
import type { EmailTemplate } from '@/schemas/email-template.schema'
import { fillEmailHtml } from '@/modules/emails/email-html'
import {
  type EmailAnswer,
  type EmailValues,
  fillEmailText,
} from '@/modules/emails/email-variables'

export type RenderableTemplate = Pick<
  EmailTemplate,
  'subject' | 'preheader' | 'design' | 'html'
>

interface RenderOptions {
  values: EmailValues
  answers: EmailAnswer[]
  getImageUrl: (src: string) => string
  appUrl?: string
}

const toSingleLine = (text: string) => text.replace(/\s+/g, ' ').trim()

export async function renderTemplate(
  { subject, preheader, design, html: customHtml }: RenderableTemplate,
  { values, answers, getImageUrl, appUrl }: RenderOptions,
) {
  const title = toSingleLine(fillEmailText(subject, values))
  if (customHtml !== null)
    return {
      subject: title,
      html: fillEmailHtml({
        html: customHtml,
        preheader,
        values,
        answers,
        getImageUrl,
        appUrl,
      }),
    }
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
