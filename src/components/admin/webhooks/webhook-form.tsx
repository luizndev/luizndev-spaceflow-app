import { isKeyOf } from '@/lib/object'
import { AUDIT_ACTIONS } from '@/domain/audit/audit-actions.constants'
import type { WebhookListItem } from '@/domain/webhooks/webhook.types'
import { InputField, SwitchField } from '@/components/reservations/form-field'
import {
  type WebhookInput,
  webhookSchema,
} from '@/domain/webhooks/webhook.schema'
import { useAdminForm } from '@/hooks/use-admin-form'
import { saveWebhook } from '@/services/admin.service'
import { AdminDialog } from '../admin-dialog'
import { EventPicker } from './event-picker'
import { ScopePicker } from './scope-picker'
import { SecretField } from './secret-field'

const WIDE = 'sm:col-span-2'
const NEW_WEBHOOK: WebhookInput = {
  name: '',
  url: '',
  scope: 'TODOS',
  allEvents: true,
  actions: [],
  isActive: true,
}

export const toWebhookValues = ({
  name,
  url,
  personId,
  actions,
  isActive,
}: WebhookListItem): WebhookInput => ({
  name,
  url,
  scope: personId ? 'EU' : 'TODOS',
  allEvents: actions.length === 0,
  actions: actions.filter((action) => isKeyOf(AUDIT_ACTIONS, action)),
  isActive,
})

interface WebhookFormProps {
  webhook: WebhookListItem | null
  currentUserId: string
  onClose: () => void
}

export function WebhookForm({
  webhook,
  currentUserId,
  onClose,
}: WebhookFormProps) {
  const form = useAdminForm({
    initialValues: webhook ? toWebhookValues(webhook) : NEW_WEBHOOK,
    schema: webhookSchema,
    save: (values) => saveWebhook(webhook?.id, values),
    successMessage: 'Webhook salvo',
    onSaved: onClose,
  })
  const { values, errors, bind, bindInput, bindSwitch } = form
  const isFromOther = webhook?.personId && webhook.personId !== currentUserId

  return (
    <AdminDialog
      title={webhook ? 'Editar webhook' : 'Novo webhook'}
      description="A cada ação escolhida, o SpaceFlow envia os dados dela para o endereço abaixo."
      form={form}
      onClose={onClose}
    >
      <InputField
        {...bindInput('name')}
        label="Nome"
        placeholder="Avisar a equipe"
        fieldClassName={WIDE}
      />
      <InputField
        {...bindInput('url')}
        type="url"
        label="Endereço (URL)"
        placeholder="https://"
        help="O endereço que o outro sistema (n8n, Zapier, Make ou o seu próprio programa) dá para receber os dados."
        fieldClassName={WIDE}
      />
      <ScopePicker
        value={values.scope}
        personName={isFromOther ? webhook.person?.name : undefined}
        onChange={bind('scope').onChange}
      />
      <SwitchField
        {...bindSwitch('allEvents')}
        label="Todos os eventos"
        description="Inclui os que forem criados no futuro"
        className={WIDE}
      />
      {!values.allEvents && (
        <EventPicker
          selected={values.actions}
          error={values.actions.length === 0 ? errors.actions : undefined}
          onChange={bind('actions').onChange}
        />
      )}
      <SwitchField
        {...bindSwitch('isActive')}
        label="Ativo"
        description="Desligado, nada é enviado"
        className={WIDE}
      />
      {webhook && <SecretField secret={webhook.secret} />}
    </AdminDialog>
  )
}
