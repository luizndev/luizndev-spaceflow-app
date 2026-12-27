import type { CSSProperties, ReactNode } from 'react'
import { Button, Column, Hr, Img, Link, Row, Section } from 'react-email'
import type { EmailBlock, EmailBlockOf } from '@/schemas/email-template.schema'
import {
  EMAIL_FONTS,
  HEADING_SIZES,
  LINE_HEIGHT,
  TEXT_SIZE,
} from '@/constants/email-options.constants'
import type { EmailRenderer } from './email-renderer'
import { RichTextContent } from './rich-text-content'

const COLUMN_GAP = 12
const HEADING_LINE_HEIGHT = 1.25

export const getTextStyle = (
  { theme }: Pick<EmailRenderer, 'theme'>,
  level?: 1 | 2 | 3,
): CSSProperties => ({
  color: theme.textColor,
  fontFamily: EMAIL_FONTS[theme.font].family,
  fontSize: level ? HEADING_SIZES[level] : TEXT_SIZE,
  lineHeight: level ? HEADING_LINE_HEIGHT : LINE_HEIGHT,
  fontWeight: level ? 700 : 400,
  wordBreak: 'break-word',
})

export type TextSlot = 'content' | 'left' | 'right'

interface EmailBlockViewProps {
  block: EmailBlock
  renderer: EmailRenderer
  renderText?: (slot: TextSlot) => ReactNode
}

type PartProps<Type extends EmailBlock['type']> = Omit<
  EmailBlockViewProps,
  'block'
> & { block: EmailBlockOf<Type> }

const getText = (
  slot: TextSlot,
  content: Parameters<typeof RichTextContent>[0]['content'],
  { renderer, renderText }: Omit<EmailBlockViewProps, 'block'>,
) =>
  renderText?.(slot) ?? (
    <RichTextContent content={content} renderer={renderer} />
  )

function ButtonPart({ block, renderer }: PartProps<'button'>) {
  return (
    <div style={{ textAlign: block.align }}>
      <Button
        href={renderer.fill(block.href)}
        style={{
          ...getTextStyle(renderer),
          fontWeight: 600,
          padding: '13px 24px',
          color: block.textColor,
          backgroundColor: block.color,
          borderRadius: block.radius,
          textAlign: 'center',
          boxSizing: 'border-box',
          ...(block.isFullWidth && { display: 'block', width: '100%' }),
        }}
      >
        {renderer.fill(block.label)}
      </Button>
    </div>
  )
}

const IMAGE_MARGIN = {
  left: '0 auto 0 0',
  center: '0 auto',
  right: '0 0 0 auto',
}

function ImagePart({ block, renderer }: PartProps<'image'>) {
  const image = (
    <Img
      src={renderer.getImageUrl(block.src)}
      alt={renderer.fill(block.alt)}
      style={{
        width: `${block.width}%`,
        height: 'auto',
        margin: IMAGE_MARGIN[block.align],
        borderRadius: block.radius,
      }}
    />
  )
  return block.href ? (
    <Link href={renderer.fill(block.href)}>{image}</Link>
  ) : (
    image
  )
}

function HighlightPart({ block, renderer }: PartProps<'highlight'>) {
  return (
    <Section
      style={{ backgroundColor: block.color, borderRadius: block.radius }}
    >
      <Row>
        <Column
          style={{
            ...getTextStyle(renderer),
            color: block.textColor,
            padding: '16px 20px',
            textAlign: block.align,
          }}
        >
          {block.label && (
            <div style={{ fontSize: 13 }}>{renderer.fill(block.label)}</div>
          )}
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.3 }}>
            {renderer.fill(block.value)}
          </div>
        </Column>
      </Row>
    </Section>
  )
}

function AnswersPart({ block, renderer }: PartProps<'answers'>) {
  const cell: CSSProperties = {
    ...getTextStyle(renderer),
    fontSize: 14,
    padding: '9px 0',
    borderBottom: '1px solid #e5e6e8',
    verticalAlign: 'top',
  }
  if (renderer.answersPlaceholder)
    return (
      <div style={getTextStyle(renderer)}>{renderer.answersPlaceholder}</div>
    )
  return renderer.answers.map(({ label, value }, index) => (
    <Row key={index}>
      <Column style={{ ...cell, width: '42%', color: block.labelColor }}>
        {label}
      </Column>
      <Column style={{ ...cell, fontWeight: 600 }}>
        <span style={{ whiteSpace: 'pre-line' }}>{value}</span>
      </Column>
    </Row>
  ))
}

function ColumnsPart({ block, ...text }: PartProps<'columns'>) {
  const style: CSSProperties = {
    ...getTextStyle(text.renderer),
    width: '50%',
    verticalAlign: 'top',
  }
  return (
    <Row>
      <Column
        className="email-column"
        style={{ ...style, paddingRight: COLUMN_GAP }}
      >
        {getText('left', block.left, text)}
      </Column>
      <Column className="email-column" style={style}>
        {getText('right', block.right, text)}
      </Column>
    </Row>
  )
}

function LinksPart({ block, renderer }: PartProps<'links'>) {
  return (
    <div
      style={{
        ...getTextStyle(renderer),
        fontSize: 14,
        textAlign: block.align,
      }}
    >
      {block.items.map(({ label, href }, index) => (
        <span key={index}>
          {index > 0 && <span style={{ color: block.color }}> · </span>}
          <Link
            href={renderer.fill(href)}
            style={{ color: block.color, textDecoration: 'underline' }}
          >
            {renderer.fill(label)}
          </Link>
        </span>
      ))}
    </div>
  )
}

function Part({ block, ...props }: EmailBlockViewProps) {
  switch (block.type) {
    case 'heading':
      return (
        <div
          role="heading"
          aria-level={block.level}
          style={getTextStyle(props.renderer, block.level)}
        >
          {getText('content', block.content, props)}
        </div>
      )
    case 'text':
      return (
        <div style={getTextStyle(props.renderer)}>
          {getText('content', block.content, props)}
        </div>
      )
    case 'button':
      return <ButtonPart block={block} {...props} />
    case 'image':
      return <ImagePart block={block} {...props} />
    case 'highlight':
      return <HighlightPart block={block} {...props} />
    case 'answers':
      return <AnswersPart block={block} {...props} />
    case 'columns':
      return <ColumnsPart block={block} {...props} />
    case 'links':
      return <LinksPart block={block} {...props} />
    case 'divider':
      return (
        <Hr
          style={{
            margin: 0,
            borderTop: `${block.thickness}px solid ${block.color}`,
          }}
        />
      )
    case 'spacer':
      return (
        <div style={{ height: block.height, lineHeight: `${block.height}px` }}>
          {'\u00a0'}
        </div>
      )
  }
}

export function EmailBlockView(props: EmailBlockViewProps) {
  const { background, paddingX, paddingY } = props.block
  return (
    <Section
      style={{
        padding: `${paddingY}px ${paddingX}px`,
        ...(background && { backgroundColor: background }),
      }}
    >
      <Part {...props} />
    </Section>
  )
}
