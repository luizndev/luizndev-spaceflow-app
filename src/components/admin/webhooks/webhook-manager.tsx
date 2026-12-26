'use client'

import type { SortGetters } from '@/domain/tables/paging'
import type { WebhookListItem } from '@/domain/webhooks/webhook.types'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/reservations/empty-state'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAdminAction } from '@/hooks/use-admin-action'
import { useTable } from '@/hooks/use-table'
import { DeliveryHistory } from './delivery-history'
import { WebhookForm } from './webhook-form'
import { WebhookRow } from './webhook-row'

const SORT: SortGetters<WebhookListItem> = {
  name: ({ name }) => name,
  scope: ({ person }) => person?.name ?? '',
}

interface WebhookManagerProps {
  webhooks: WebhookListItem[]
  currentUserId: string
}

export function WebhookManager({
  webhooks,
  currentUserId,
}: WebhookManagerProps) {
  const [editing, setEditing] = useState<WebhookListItem | 'novo' | null>(null)
  const [viewing, setViewing] = useState<WebhookListItem | null>(null)
  const { isLoading, run } = useAdminAction()
  const { rows, getSortProps, pagination } = useTable(webhooks, SORT)

  function getScope({ personId, person }: WebhookListItem) {
    if (!personId) return 'O sistema todo'
    return personId === currentUserId ? 'Só eu' : `Só ${person?.name}`
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Button
        type="button"
        onClick={() => setEditing('novo')}
        className="self-end"
      >
        <Plus /> Novo webhook
      </Button>

      {webhooks.length === 0 ? (
        <EmptyState
          title="Nenhum webhook"
          description="Crie o primeiro para avisar outro sistema quando algo acontecer aqui."
        />
      ) : (
        <>
          <Table className="min-w-[960px]">
            <TableHeader>
              <TableRow>
                <TableHead {...getSortProps('name')}>Webhook</TableHead>
                <TableHead {...getSortProps('scope')}>Alcance</TableHead>
                <TableHead>Eventos</TableHead>
                <TableHead>Último envio</TableHead>
                <TableHead>Ativo</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((webhook) => (
                <WebhookRow
                  key={webhook.id}
                  webhook={webhook}
                  scope={getScope(webhook)}
                  isLoading={isLoading}
                  run={run}
                  onEdit={() => setEditing(webhook)}
                  onViewDeliveries={() => setViewing(webhook)}
                />
              ))}
            </TableBody>
          </Table>
          <Pagination {...pagination} />
        </>
      )}
      {editing && (
        <WebhookForm
          webhook={editing === 'novo' ? null : editing}
          currentUserId={currentUserId}
          onClose={() => setEditing(null)}
        />
      )}
      {viewing && (
        <DeliveryHistory webhook={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  )
}
