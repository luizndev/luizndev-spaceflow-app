import type { WebhookListItem } from '@/types/webhook.types'
import type { AdminAction } from '@/hooks/use-admin-action'
import { History, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { TableCell, TableRow } from '@/components/ui/table'
import { getActionLabel } from '@/constants/audit-actions.constants'
import { formatDateTime } from '@/utils/format'
import {
  deleteWebhook,
  saveWebhook,
  testWebhook,
} from '@/services/admin.service'
import { RowActions } from '../../_components/row-actions'
import { DeliveryStatus } from './delivery-status'
import { toWebhookValues } from './webhook-form'

function getEventsText({ actions }: WebhookListItem) {
  if (actions.length === 0) return 'Todos'
  return actions.length === 1
    ? getActionLabel(actions[0])
    : `${actions.length} eventos`
}

async function sendTest(id: string) {
  const { error } = await testWebhook(id)
  if (error) throw new Error(`O teste falhou: ${error}`)
}

interface WebhookRowProps extends AdminAction {
  webhook: WebhookListItem
  scope: string
  onEdit: () => void
  onViewDeliveries: () => void
}

export function WebhookRow({
  webhook,
  scope,
  isLoading,
  run,
  onEdit,
  onViewDeliveries,
}: WebhookRowProps) {
  const { id, name, url, isActive } = webhook
  const [last] = webhook.deliveries

  return (
    <TableRow>
      <TableCell className="max-w-64">
        <span className="block truncate font-medium">{name}</span>
        <span className="block truncate text-muted-foreground">
          {new URL(url).host}
        </span>
      </TableCell>
      <TableCell>{scope}</TableCell>
      <TableCell>{getEventsText(webhook)}</TableCell>
      <TableCell>
        {last ? (
          <span className="flex flex-col items-start gap-1">
            <DeliveryStatus {...last} />
            <span className="text-xs tabular-nums text-muted-foreground">
              {formatDateTime(last.createdAt)}
            </span>
          </span>
        ) : (
          <span className="text-muted-foreground">Nenhum</span>
        )}
      </TableCell>
      <TableCell>
        <Switch
          aria-label={`${name}: ativo`}
          checked={isActive}
          disabled={isLoading}
          onChange={(isActive) =>
            run(
              () => saveWebhook(id, { ...toWebhookValues(webhook), isActive }),
              isActive ? 'Webhook ativado' : 'Webhook desativado',
            )
          }
        />
      </TableCell>
      <TableCell align="right">
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading}
            aria-label={`Testar ${name}`}
            onClick={() => run(() => sendTest(id), 'Teste entregue')}
          >
            <Send /> Testar
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Ver os envios de ${name}`}
            onClick={onViewDeliveries}
          >
            <History />
          </Button>
          <RowActions
            name={name}
            isLoading={isLoading}
            onEdit={onEdit}
            onDelete={() => run(() => deleteWebhook(id), 'Webhook excluído')}
          />
        </div>
      </TableCell>
    </TableRow>
  )
}
