import { EmailBlockView } from '@/components/emails/email-block-view'
import { createEmailRenderer } from '@/components/emails/email-renderer'
import { getImageAddress } from '@/modules/emails/email-images'
import { SAMPLE_ANSWERS, SAMPLE_VALUES } from '@/modules/emails/email-variables'
import type { EmailDesign } from '@/schemas/email-template.schema'

const SCALE = 0.44

export function EmailThumbnail({ design }: { design: EmailDesign }) {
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
