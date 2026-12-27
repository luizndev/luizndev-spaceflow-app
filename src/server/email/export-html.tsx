import { pretty, render } from 'react-email'
import { EmailDocument } from '@/components/emails/email-document'
import { getImageAddress } from '@/modules/emails/email-images'
import { ANSWERS_TABLE } from '@/modules/emails/email-html'
import type { EmailTemplate } from '@/schemas/email-template.schema'
import { toPlaceholder } from '@/utils/placeholders'

const REACT_MARKERS = /<!--(\s*\/?\$?\s*|html|head|body)-->/g

export async function exportHtml({
  subject,
  design,
}: Pick<EmailTemplate, 'subject' | 'design'>) {
  const html = await render(
    <EmailDocument
      title={subject}
      preheader=""
      design={design}
      renderer={{
        theme: design.theme,
        answers: [],
        answersPlaceholder: toPlaceholder(ANSWERS_TABLE),
        fill: (text) => text,
        getValue: toPlaceholder,
        getImageUrl: getImageAddress,
      }}
    />,
  )
  return pretty(html.replace(REACT_MARKERS, ''))
}
