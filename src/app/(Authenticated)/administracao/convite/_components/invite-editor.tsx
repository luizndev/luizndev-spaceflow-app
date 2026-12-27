'use client'

import { useRef } from 'react'
import { flushSync } from 'react-dom'
import {
  InputField,
  SwitchField,
  TextAreaField,
} from '@/components/forms/form-field'
import { Button } from '@/components/ui/button'
import { SubmitButton } from '@/components/ui/submit-button'
import { DEFAULT_INVITE, type InviteKey } from '@/constants/invite.constants'
import { useAdminForm } from '@/hooks/use-admin-form'
import { toPlaceholder } from '@/modules/calendar/invite-template'
import { inviteSchema, type InviteTemplate } from '@/schemas/invite.schema'
import { saveInvite } from '@/services/admin.service'
import { InvitePreview } from './invite-preview'
import { KeyChips } from './key-chips'

type TextField = 'title' | 'description'

export function InviteEditor({ invite }: { invite: InviteTemplate }) {
  const form = useAdminForm({
    initialValues: invite,
    schema: inviteSchema,
    save: saveInvite,
    successMessage: 'Convite salvo',
  })
  const { values, setValues, bindInput, bindSwitch } = form
  const inputs = useRef<
    Partial<Record<TextField, HTMLInputElement | HTMLTextAreaElement | null>>
  >({})
  const target = useRef<TextField>('description')

  const bindText = (name: TextField) => ({
    ...bindInput(name),
    ref: (input: HTMLInputElement | HTMLTextAreaElement | null) => {
      inputs.current[name] = input
    },
    onFocus: () => {
      target.current = name
    },
  })

  function insertKey(key: InviteKey) {
    const name = target.current
    const input = inputs.current[name]
    const text = values[name]
    const start = input?.selectionStart ?? text.length
    const end = input?.selectionEnd ?? start
    const placeholder = toPlaceholder(key)
    flushSync(() =>
      setValues({
        [name]: text.slice(0, start) + placeholder + text.slice(end),
      }),
    )
    const cursor = start + placeholder.length
    input?.focus()
    input?.setSelectionRange(cursor, cursor)
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <form
        noValidate
        onSubmit={form.handleSubmit}
        className="flex min-w-0 flex-col gap-5"
      >
        <SwitchField
          {...bindSwitch('isActive')}
          label="Convidar ao confirmar"
          description="Se a reserva for negada depois, o evento é cancelado"
        />
        <KeyChips onInsert={insertKey} />
        <InputField {...bindText('title')} label="Título" />
        <TextAreaField
          {...bindText('description')}
          label="Descrição"
          rows={12}
        />
        <div className="flex flex-wrap gap-3">
          <SubmitButton isLoading={form.isLoading} className="h-10 px-6">
            Salvar
          </SubmitButton>
          <Button
            type="button"
            variant="ghost"
            className="h-10"
            onClick={() => setValues(DEFAULT_INVITE)}
          >
            Usar o texto padrão
          </Button>
        </div>
      </form>
      <InvitePreview title={values.title} description={values.description} />
    </div>
  )
}
