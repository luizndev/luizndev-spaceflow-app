import { Body, Container, Head, Html, Preview } from 'react-email'
import type { EmailDesign } from '@/schemas/email-template.schema'
import { EmailBlockView } from './email-block-view'
import type { EmailRenderer } from './email-renderer'

const OUTSIDE_SPACE = 24
const MOBILE_STYLES = `
  @media only screen and (max-width: 600px) {
    .email-column { display: block !important; width: 100% !important; padding: 0 0 12px !important; box-sizing: border-box; }
  }
`

interface EmailDocumentProps {
  title: string
  preheader: string
  design: EmailDesign
  renderer: EmailRenderer
}

export function EmailDocument({
  title,
  preheader,
  design: { theme, blocks },
  renderer,
}: EmailDocumentProps) {
  return (
    <Html lang="pt-BR">
      <Head>
        <title>{title}</title>
        <style>{MOBILE_STYLES}</style>
      </Head>
      <Body
        lang="pt-BR"
        style={{
          margin: 0,
          padding: `${OUTSIDE_SPACE}px 8px`,
          backgroundColor: theme.background,
        }}
      >
        {preheader && <Preview>{preheader}</Preview>}
        <Container
          style={{
            width: '100%',
            maxWidth: theme.width,
            backgroundColor: theme.surface,
            borderRadius: theme.radius,
            overflow: 'hidden',
          }}
        >
          {blocks.map((block) => (
            <EmailBlockView key={block.id} block={block} renderer={renderer} />
          ))}
        </Container>
      </Body>
    </Html>
  )
}
