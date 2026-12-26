import { useEffect, useMemo, useState } from 'react'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { fillEmailHtml } from '@/modules/emails/email-html'
import { getImageAddress } from '@/modules/emails/email-images'
import {
  getSampleValues,
  SAMPLE_ANSWERS,
} from '@/modules/emails/email-variables'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

const TYPING_PAUSE_IN_MS = 300
const MOBILE_WIDTH = 390
const FIRST_HEIGHT = 600

export function HtmlResult({ editor }: { editor: EmailEditorState }) {
  const { template, variableGroups, device } = editor
  const code = useDebouncedValue(template.html ?? '', TYPING_PAUSE_IN_MS)
  const [height, setHeight] = useState(FIRST_HEIGHT)
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null)
  const page = useMemo(
    () =>
      fillEmailHtml({
        html: code,
        preheader: '',
        values: getSampleValues(variableGroups),
        answers: SAMPLE_ANSWERS,
        getImageUrl: getImageAddress,
      }),
    [code, variableGroups],
  )

  useEffect(() => {
    if (!frame) return
    const measure = () => {
      const content = frame.contentDocument?.documentElement
      if (content) setHeight(content.offsetHeight)
    }
    const observer = new ResizeObserver(measure)
    const watch = () => {
      observer.disconnect()
      const content = frame.contentDocument?.documentElement
      if (content) observer.observe(content)
      measure()
    }
    frame.addEventListener('load', watch)
    watch()
    return () => {
      frame.removeEventListener('load', watch)
      observer.disconnect()
    }
  }, [frame])

  return (
    <iframe
      ref={setFrame}
      title="Resultado do HTML"
      srcDoc={page}
      sandbox="allow-same-origin"
      scrolling="no"
      className="pointer-events-none mx-auto block w-full rounded-lg border bg-white transition-[max-width] duration-300"
      style={{ height, maxWidth: device === 'mobile' ? MOBILE_WIDTH : '100%' }}
    />
  )
}
