import { EmailBlockView } from '@/components/emails/email-block-view'
import { createEmailRenderer } from '@/components/emails/email-renderer'
import { fillEmailHtml } from '@/modules/emails/email-html'
import { getImageAddress } from '@/modules/emails/email-images'
import { SAMPLE_ANSWERS, SAMPLE_VALUES } from '@/modules/emails/email-variables'
import type { EmailDesign } from '@/schemas/email-template.schema'

const SCALE = 0.44
const FRAME_WIDTH = 640

const FRAME_HEIGHT = 480

function HtmlThumbnail({ html }: { html: string }) {
  return (
    <div
      inert
      aria-hidden="true"
      className="flex h-52 justify-center overflow-hidden rounded-t-xl border-b bg-white"
    >
      <iframe
        title="Miniatura do e-mail"
        loading="lazy"
        sandbox=""
        tabIndex={-1}
        scrolling="no"
        srcDoc={fillEmailHtml({
          html,
          preheader: '',
          values: SAMPLE_VALUES,
          answers: SAMPLE_ANSWERS,
          getImageUrl: getImageAddress,
        })}
        className="pointer-events-none shrink-0 origin-top"
        style={{
          width: FRAME_WIDTH,
          height: FRAME_HEIGHT,
          marginInline: -FRAME_WIDTH / 2,
          transform: `scale(${SCALE})`,
        }}
      />
    </div>
  )
}

interface EmailThumbnailProps {
  design: EmailDesign
  html: string | null
}

export function EmailThumbnail({ design, html }: EmailThumbnailProps) {
  return html === null ? (
    <BlocksThumbnail design={design} />
  ) : (
    <HtmlThumbnail html={html} />
  )
}

function BlocksThumbnail({ design }: { design: EmailDesign }) {
  const { theme, blocks } = design
  const renderer = createEmailRenderer({
    theme,
    values: SAMPLE_VALUES,
    answers: SAMPLE_ANSWERS,
    getImageUrl: getImageAddress,
  })

  return (
    <div
      inert
      aria-hidden="true"
      className="email-canvas flex h-52 justify-center overflow-hidden rounded-t-xl border-b pt-5"
      style={{ backgroundColor: theme.background }}
    >
      <div
        className="h-fit shrink-0 origin-top overflow-hidden shadow-lg"
        style={{
          width: theme.width,
          marginInline: `${-theme.width / 2}px`,
          transform: `scale(${SCALE})`,
          backgroundColor: theme.surface,
          borderRadius: theme.radius,
        }}
      >
        {blocks.map((block) => (
          <EmailBlockView key={block.id} block={block} renderer={renderer} />
        ))}
      </div>
    </div>
  )
}
