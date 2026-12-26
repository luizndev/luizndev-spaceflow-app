import { useEffect, useState } from 'react'
import type {
  FormDefinition,
  ReservationForm,
} from '@/schemas/form-definition.schema'
import {
  getFormProblems,
  type InsertedField,
  nameNewFields,
  NEW_FORM,
  toSlug,
} from '@/modules/forms/form-editing'
import { saveForm } from '@/services/admin.service'
import { useAdminAction } from './use-admin-action'
import { useNavigation } from './use-navigation'

function useLeaveWarning(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])
}

export function useFormEditor(reservationForm?: ReservationForm) {
  const isNew = !reservationForm
  const navigation = useNavigation()
  const { isLoading, run } = useAdminAction()
  const [form, setForm] = useState(reservationForm ?? NEW_FORM)
  const [saved, setSaved] = useState(form)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [problems, setProblems] = useState<string[]>([])
  const isDirty = form !== saved
  useLeaveWarning(isDirty)

  const update = (changes: Partial<ReservationForm>) =>
    setForm((current) => ({ ...current, ...changes }))
  const setDefinition = (definicao: FormDefinition) => update({ definicao })

  function rename(nome: string) {
    const followsName = isNew && form.id === toSlug(form.nome)
    update({ nome, ...(followsName && { id: toSlug(nome) }) })
  }

  function insert(inserted: InsertedField | null) {
    if (!inserted) return
    setDefinition(inserted.definicao)
    setActiveId(inserted.id)
  }

  async function save() {
    const named = { ...form, definicao: nameNewFields(form.definicao) }
    const found = getFormProblems(named)
    setProblems(found)
    if (found.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const isSaved = await run(
      () => saveForm(isNew ? null : form.id, named),
      'Formulário salvo',
    )
    if (!isSaved) return
    setForm(named)
    setSaved(named)
    setActiveId(null)
    if (isNew) navigation.push(`/administracao/formularios/${form.id}`)
  }

  return {
    form,
    definicao: form.definicao,
    isNew,
    isDirty,
    isLoading,
    isPublished: !isNew && saved.ativo,
    activeId,
    problems,
    setActiveId,
    update,
    setDefinition,
    updateDefinition: (changes: Partial<FormDefinition>) =>
      setDefinition({ ...form.definicao, ...changes }),
    rename,
    insert,
    save,
  }
}

export type FormEditorState = ReturnType<typeof useFormEditor>
