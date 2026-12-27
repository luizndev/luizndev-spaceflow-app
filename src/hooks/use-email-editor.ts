import type { Editor } from '@tiptap/react'
import { useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { BlockType } from '@/constants/email-options.constants'
import { getTrigger } from '@/constants/email-triggers.constants'
import { withHtmlVariables } from '@/modules/emails/email-html'
import { createBlock } from '@/modules/emails/email-blocks'
import {
  duplicateBlock,
  insertBlock,
  moveBlock,
  removeBlock,
  shiftBlock,
  updateBlock,
} from '@/modules/emails/email-editing'
import {
  getVariableGroups,
  type TemplateForm,
} from '@/modules/emails/email-variables'
import {
  type EmailBlock,
  type EmailDesign,
  type EmailTemplate,
  emailTemplateSchema,
  type EmailTheme,
} from '@/schemas/email-template.schema'
import {
  exportEmailHtml,
  previewEmailTemplate,
  saveEmailTemplate,
  sendTestEmail,
} from '@/services/email.service'
import { getErrorMessage } from '@/utils/errors'
import { useAdminAction } from './use-admin-action'
import { useHistory } from './use-history'
import { useLeaveWarning } from './use-leave-warning'
import { useNavigation } from './use-navigation'

export type EmailPanel = 'sending' | 'block' | 'style' | 'result'
export type EmailDevice = 'desktop' | 'mobile'
export interface EmailPreview {
  subject: string
  html: string
}
export interface CodeEditor {
  insert: (text: string) => void
}
export interface ClickPoint {
  x: number
  y: number
}

interface EmailEditorOptions {
  id: string | null
  template: EmailTemplate
  forms: TemplateForm[]
}

const getOpenPanel = (panel: EmailPanel, isHtml: boolean): EmailPanel => {
  if (isHtml) return panel === 'sending' ? 'sending' : 'result'
  return panel === 'result' ? 'sending' : panel
}

const getProblems = (template: EmailTemplate) => {
  const result = emailTemplateSchema.safeParse(template)
  return result.success
    ? []
    : [...new Set(result.error.issues.map(({ message }) => message))]
}

export function useEmailEditor({ id, template, forms }: EmailEditorOptions) {
  const navigation = useNavigation()
  const { isLoading, run } = useAdminAction()
  const history = useHistory(template)
  const { value: current, change } = history
  const [saved, setSaved] = useState(template)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panel, setPanel] = useState<EmailPanel>('sending')
  const [device, setDevice] = useState<EmailDevice>('desktop')
  const [problems, setProblems] = useState<string[]>([])
  const [textEditor, setTextEditor] = useState<Editor | null>(null)
  const [codeEditor, setCodeEditor] = useState<CodeEditor | null>(null)
  const [preview, setPreview] = useState<EmailPreview | null>(null)
  const [isWorking, setIsWorking] = useState(false)
  const clickPoint = useRef<ClickPoint | null>(null)
  const isDirty = current !== saved
  const isHtml = current.html !== null
  useLeaveWarning(isDirty)

  const variableGroups = useMemo(
    () =>
      getVariableGroups(
        current.trigger,
        forms.filter((form) => current.formIds.includes(form.id)),
      ),
    [current.trigger, current.formIds, forms],
  )

  const codeGroups = useMemo(
    () => withHtmlVariables(variableGroups, getTrigger(current.trigger)),
    [variableGroups, current.trigger],
  )

  const update = (changes: Partial<EmailTemplate>, key?: string) =>
    change((value) => ({ ...value, ...changes }), key)
  const updateDesign = (
    edit: (design: EmailDesign) => EmailDesign,
    key?: string,
  ) =>
    change((value) => {
      const design = edit(value.design)
      return design === value.design ? value : { ...value, design }
    }, key)

  function select(blockId: string | null, point: ClickPoint | null = null) {
    if (blockId === selectedId) return
    clickPoint.current = point
    setSelectedId(blockId)
    setTextEditor(null)
    if (blockId) setPanel('block')
    else if (panel === 'block') setPanel('sending')
  }

  function check() {
    const found = getProblems(current)
    setProblems(found)
    if (found.length > 0) window.scrollTo({ top: 0, behavior: 'smooth' })
    return found.length === 0
  }

  async function work(action: () => Promise<void>) {
    if (!check()) return
    setIsWorking(true)
    try {
      await action()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsWorking(false)
    }
  }

  return {
    ...history,
    id,
    template: current,
    design: current.design,
    forms,
    variableGroups,
    codeGroups,
    isHtml,
    isDirty,
    isBusy: isLoading || isWorking,
    problems,
    selected:
      current.design.blocks.find((block) => block.id === selectedId) ?? null,
    select,
    clickPoint,
    panel: getOpenPanel(panel, isHtml),
    setPanel,
    device,
    setDevice,
    textEditor,
    setTextEditor,
    codeEditor,
    setCodeEditor,
    preview,
    closePreview: () => setPreview(null),
    update,
    updateTheme: (changes: Partial<EmailTheme>, key?: string) =>
      updateDesign(
        (design) => ({ ...design, theme: { ...design.theme, ...changes } }),
        key,
      ),
    updateBlock: (
      blockId: string,
      changes: Partial<EmailBlock>,
      field = Object.keys(changes).join(),
    ) =>
      updateDesign(
        (design) => updateBlock(design, blockId, changes),
        `${blockId}.${field}`,
      ),
    addBlock(type: BlockType, index?: number) {
      const selectedIndex = current.design.blocks.findIndex(
        (block) => block.id === selectedId,
      )
      const block = createBlock(type) as EmailBlock
      const afterSelected = selectedIndex < 0 ? undefined : selectedIndex + 1
      updateDesign((design) =>
        insertBlock(design, block, index ?? afterSelected),
      )
      select(block.id)
    },
    moveBlock: (blockId: string, index: number) =>
      updateDesign((design) => moveBlock(design, blockId, index)),
    shiftBlock: (blockId: string, step: -1 | 1) =>
      updateDesign((design) => shiftBlock(design, blockId, step)),
    duplicateBlock(blockId: string) {
      const copy = duplicateBlock(current.design, blockId)
      updateDesign(() => copy.design)
      select(copy.id)
    },
    removeBlock(blockId: string) {
      updateDesign((design) => removeBlock(design, blockId))
      select(null)
    },
    openHtml: () =>
      work(async () => {
        const { html } = await exportEmailHtml(current)
        select(null)
        setPanel('result')
        update({ html })
      }),
    async openBlocks() {
      setProblems([])
      setPanel('sending')
      update({ html: null })
      return true
    },
    showPreview: () =>
      work(async () => setPreview(await previewEmailTemplate(current))),
    sendTest: () =>
      work(async () => {
        const { to, isDelivered } = await sendTestEmail(current)
        toast.success(
          isDelivered
            ? `Teste enviado para ${to}`
            : 'Sem RESEND_API_KEY, o teste saiu no terminal do servidor',
        )
      }),
    async save() {
      if (!check()) return
      const result = { id }
      const isSaved = await run(async () => {
        result.id = (await saveEmailTemplate(id, current)).id
      }, 'Template salvo')
      if (!isSaved) return
      setSaved(current)
      if (!id) navigation.push(`/administracao/emails/${result.id}`)
    },
  }
}

export type EmailEditorState = ReturnType<typeof useEmailEditor>
