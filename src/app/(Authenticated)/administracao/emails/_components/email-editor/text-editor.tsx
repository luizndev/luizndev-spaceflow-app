import { type Editor, EditorContent, useEditor } from '@tiptap/react'
import { type RefObject, useEffect, useRef } from 'react'
import type { ClickPoint } from '@/hooks/use-email-editor'
import {
  getVariableLabel,
  type VariableGroup,
} from '@/modules/emails/email-variables'
import type { RichText } from '@/schemas/email-template.schema'
import { readPlaceholder } from '@/utils/placeholders'
import { createTextExtensions } from './text-extensions'

interface TextEditorProps {
  label: string
  content: RichText
  groups: VariableGroup[]
  clickPoint: RefObject<ClickPoint | null>
  onActivate: (editor: Editor) => void
  onChange: (content: RichText) => void
}

function focusAt(editor: Editor, { x, y }: ClickPoint) {
  const { left, right, top, bottom } = editor.view.dom.getBoundingClientRect()
  const isInside = x > left && x < right && y > top && y < bottom
  if (!isInside) return false
  const position = editor.view.posAtCoords({ left: x, top: y })
  editor.commands.focus(position?.pos ?? 'end')
  return true
}

export function TextEditor({
  label,
  content,
  groups,
  clickPoint,
  onActivate,
  onChange,
}: TextEditorProps) {
  const known = useRef(content)
  const latest = useRef({ groups, onActivate, onChange })
  useEffect(() => {
    latest.current = { groups, onActivate, onChange }
  })

  const editor = useEditor({
    immediatelyRender: false,
    extensions: createTextExtensions((key) => getVariableLabel(key, groups)),
    content,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-label': label,
        'aria-multiline': 'true',
        class: 'email-text outline-none',
      },
      handleDrop: (view, event) => {
        const key = readPlaceholder(
          event.dataTransfer?.getData('text/plain') ?? '',
        )
        const position = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })
        if (!key || !position) return false
        const node = view.state.schema.nodes.variable.create({ key })
        view.dispatch(view.state.tr.insert(position.pos, node))
        event.preventDefault()
        return true
      },
    },
    onCreate: ({ editor: created }) => {
      const point = clickPoint.current
      const isFocused = point && focusAt(created, point)
      if (isFocused) clickPoint.current = null
      if (isFocused || label !== 'Coluna da direita')
        latest.current.onActivate(created)
    },
    onFocus: ({ editor: focused }) => latest.current.onActivate(focused),
    onUpdate: ({ editor: changed }) => {
      const next = structuredClone(changed.getJSON()) as RichText
      known.current = next
      latest.current.onChange(next)
    },
  })

  useEffect(() => {
    if (!editor || content === known.current) return
    known.current = content
    editor.commands.setContent(content, { emitUpdate: false })
  }, [editor, content])

  return <EditorContent editor={editor} />
}
