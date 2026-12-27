'use client'

import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { CodeEditor } from '@/hooks/use-email-editor'
import type { VariableGroup } from '@/modules/emails/email-variables'
import { findTextChange } from '@/utils/text-change'
import { createHtmlExtensions } from './html-extensions'

interface CodeAreaProps {
  label: string
  value: string
  groups: VariableGroup[]
  onChange: (code: string) => void
  onReady: (editor: CodeEditor | null) => void
}

export default function CodeArea({
  label,
  value,
  groups,
  onChange,
  onReady,
}: CodeAreaProps) {
  const container = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView>(null)

  const latest = useRef({ value, groups, onChange, onReady })
  useLayoutEffect(() => {
    latest.current = { value, groups, onChange, onReady }
  })

  useEffect(() => {
    const editor = new EditorView({
      parent: container.current!,
      state: EditorState.create({
        doc: latest.current.value,
        extensions: createHtmlExtensions({
          label,
          getGroups: () => latest.current.groups,
          onChange: (code) => latest.current.onChange(code),
        }),
      }),
    })
    view.current = editor
    latest.current.onReady({
      insert(text) {
        editor.dispatch(editor.state.replaceSelection(text), {
          scrollIntoView: true,
        })
        editor.focus()
      },
    })
    return () => {
      editor.destroy()
      view.current = null
      latest.current.onReady(null)
    }
  }, [label])

  useLayoutEffect(() => {
    const editor = view.current
    const changes = editor && findTextChange(editor.state.doc.toString(), value)
    if (changes) editor.dispatch({ changes, userEvent: 'sync' })
  }, [value])

  return <div ref={container} className="h-full min-h-0 overflow-hidden" />
}
