import { type CSSProperties, Fragment, type ReactNode } from 'react'
import type {
  RichText,
  RichTextInline,
  RichTextMark,
  RichTextNode,
} from '@/schemas/email-template.schema'
import { PARAGRAPH_GAP } from '@/constants/email-options.constants'
import type { EmailRenderer } from './email-renderer'

function applyMark(mark: RichTextMark, children: ReactNode, r: EmailRenderer) {
  switch (mark.type) {
    case 'bold':
      return <strong>{children}</strong>
    case 'italic':
      return <em>{children}</em>
    case 'underline':
      return <u>{children}</u>
    case 'strike':
      return <s>{children}</s>
    case 'link':
      return (
        <a
          href={r.fill(mark.attrs.href)}
          target="_blank"
          rel="noreferrer"
          style={{ color: r.theme.linkColor, textDecoration: 'underline' }}
        >
          {children}
        </a>
      )
    case 'textStyle': {
      const { color, backgroundColor, fontSize, fontFamily } = mark.attrs
      return (
        <span
          style={{
            ...(color && { color }),
            ...(backgroundColor && { backgroundColor }),
            ...(fontSize && { fontSize }),
            ...(fontFamily && { fontFamily }),
          }}
        >
          {children}
        </span>
      )
    }
  }
}

const LINK_FIRST = (mark: RichTextMark) => (mark.type === 'link' ? 0 : 1)

function withLines(text: string) {
  return text.split('\n').map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ))
}

function Inline({
  inline,
  renderer,
}: {
  inline: RichTextInline
  renderer: EmailRenderer
}) {
  if (inline.type === 'hardBreak') return <br />
  const content =
    inline.type === 'variable'
      ? (renderer.renderVariable?.(inline.attrs.key) ??
        withLines(renderer.getValue(inline.attrs.key)))
      : withLines(renderer.fill(inline.text))
  return [...(inline.marks ?? [])]
    .sort((a, b) => LINK_FIRST(a) - LINK_FIRST(b))
    .reduce<ReactNode>(
      (children, mark) => applyMark(mark, children, renderer),
      content,
    )
}

function Node({
  node,
  isLast,
  renderer,
}: {
  node: RichTextNode
  isLast: boolean
  renderer: EmailRenderer
}) {
  const margin = `0 0 ${isLast ? 0 : PARAGRAPH_GAP}px`
  if (node.type === 'paragraph') {
    const style: CSSProperties = {
      margin,
      ...(node.attrs?.textAlign && { textAlign: node.attrs.textAlign }),
    }
    return (
      <p style={style}>
        {node.content?.length
          ? node.content.map((inline, index) => (
              <Inline key={index} inline={inline} renderer={renderer} />
            ))
          : '\u00a0'}
      </p>
    )
  }
  const List = node.type === 'bulletList' ? 'ul' : 'ol'
  return (
    <List
      style={{
        margin,
        paddingLeft: 24,
        listStyleType: node.type === 'bulletList' ? 'disc' : 'decimal',
      }}
    >
      {node.content.map((item, index) => (
        <li key={index}>
          {item.content.map((child, childIndex) => (
            <Node
              key={childIndex}
              node={child}
              isLast={childIndex === item.content.length - 1}
              renderer={renderer}
            />
          ))}
        </li>
      ))}
    </List>
  )
}

interface RichTextContentProps {
  content: RichText
  renderer: EmailRenderer
}

export const RichTextContent = ({
  content: { content },
  renderer,
}: RichTextContentProps) =>
  content.map((node, index) => (
    <Node
      key={index}
      node={node}
      isLast={index === content.length - 1}
      renderer={renderer}
    />
  ))
