import { entriesOf } from '@/lib/object'
import type { Notice } from '@/domain/notices/notice.types'
import { DateField } from '@/components/reservations/date-field'
import {
  InputField,
  SelectField,
  SwitchField,
  TextAreaField,
} from '@/components/reservations/form-field'
import {
  NOTICE_CATEGORIES,
  type NoticeInput,
  noticeSchema,
} from '@/domain/notices/notice.schema'
import { useAdminForm } from '@/hooks/use-admin-form'
import { saveNotice } from '@/services/admin.service'
import { AdminDialog } from './admin-dialog'

const WIDE = 'sm:col-span-2'
const CATEGORY_GROUPS = [
  {
    label: 'Categoria',
    options: entriesOf(NOTICE_CATEGORIES).map(([value, label]) => ({
      value,
      label,
    })),
  },
]

const NEW_NOTICE: NoticeInput = {
  category: 'AVISO',
  title: '',
  description: '',
  author: '',
  isUrgent: false,
  isActive: true,
  publishOn: '',
  expiresOn: '',
}

export const toNoticeValues = ({
  category,
  title,
  description,
  author,
  isUrgent,
  isActive,
  publicadoEm,
  venceEm,
}: Notice): NoticeInput => ({
  category,
  title,
  description,
  author,
  isUrgent,
  isActive,
  publishOn: publicadoEm,
  expiresOn: venceEm,
})

interface NoticeFormProps {
  notice: Notice | null
  onClose: () => void
}

export function NoticeForm({ notice, onClose }: NoticeFormProps) {
  const form = useAdminForm({
    initialValues: notice ? toNoticeValues(notice) : NEW_NOTICE,
    schema: noticeSchema,
    save: (values) => saveNotice(notice?.id, values),
    successMessage: 'Aviso salvo',
    onSaved: onClose,
  })
  const { bind, bindInput, bindSwitch } = form

  return (
    <AdminDialog
      title={notice ? 'Editar aviso' : 'Novo aviso'}
      description="Aparece no mural da tela inicial de todo mundo."
      form={form}
      onClose={onClose}
    >
      <InputField
        {...bindInput('title')}
        label="Título"
        fieldClassName={WIDE}
      />
      <TextAreaField
        {...bindInput('description')}
        label="Texto"
        fieldClassName={WIDE}
      />
      <SelectField
        {...bind('category')}
        label="Categoria"
        groups={CATEGORY_GROUPS}
      />
      <InputField {...bindInput('author')} label="Setor que assina" />
      <DateField
        {...bind('publishOn')}
        label="Publicar em"
        placeholder="Agora"
      />
      <DateField
        {...bind('expiresOn')}
        label="Último dia no mural"
        placeholder="Sem fim"
      />
      <SwitchField
        {...bindSwitch('isUrgent')}
        label="Urgente"
        description="Fica em destaque"
      />
      <SwitchField
        {...bindSwitch('isActive')}
        label="Ativo"
        description="Aparece no mural"
      />
    </AdminDialog>
  )
}
