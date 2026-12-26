'use client'

import type { SortGetters } from '@/domain/tables/paging'
import type { Notice } from '@/domain/notices/notice.types'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/reservations/empty-state'
import { SwitchField } from '@/components/reservations/form-field'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { NOTICE_CATEGORIES } from '@/domain/notices/notice.schema'
import { useAdminAction } from '@/hooks/use-admin-action'
import { useTable } from '@/hooks/use-table'
import { formatData } from '@/lib/format'
import {
  deleteNotice,
  saveNotice,
  setBoardActive,
} from '@/services/admin.service'
import { NoticeForm, toNoticeValues } from './notice-form'
import { RowActions } from './row-actions'

const SORT: SortGetters<Notice> = {
  title: ({ title }) => title,
  category: ({ category }) => NOTICE_CATEGORIES[category],
  published: ({ publicadoEm }) => publicadoEm,
}

function getPeriod({ publicadoEm, venceEm, isScheduled, isExpired }: Notice) {
  const start = `${isScheduled ? 'Agendado para' : 'Desde'} ${formatData(publicadoEm)}`
  if (!venceEm) return start
  return isExpired
    ? `Venceu em ${formatData(venceEm)}`
    : `${start}, até ${formatData(venceEm)}`
}

interface NoticeManagerProps {
  notices: Notice[]
  isBoardActive: boolean
}

export function NoticeManager({ notices, isBoardActive }: NoticeManagerProps) {
  const [editing, setEditing] = useState<Notice | 'novo' | null>(null)
  const { isLoading, run } = useAdminAction()
  const { rows, getSortProps, pagination } = useTable(notices, SORT)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SwitchField
          id="mural"
          label="Mural na tela inicial"
          description={
            isBoardActive
              ? 'Ligado para todo mundo'
              : 'Desligado: ninguém vê os avisos'
          }
          checked={isBoardActive}
          onChange={(isActive) =>
            run(
              () => setBoardActive(isActive),
              isActive ? 'Mural ligado' : 'Mural desligado',
            )
          }
          className="sm:w-96"
        />
        <Button type="button" onClick={() => setEditing('novo')}>
          <Plus /> Novo aviso
        </Button>
      </div>

      {notices.length === 0 ? (
        <EmptyState
          title="Nenhum aviso"
          description="Crie o primeiro aviso do mural."
        />
      ) : (
        <>
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead {...getSortProps('title')}>Aviso</TableHead>
                <TableHead {...getSortProps('category')}>Categoria</TableHead>
                <TableHead {...getSortProps('published')}>Período</TableHead>
                <TableHead>Ativo</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((notice) => (
                <TableRow key={notice.id}>
                  <TableCell className="max-w-sm">
                    <span className="block font-medium">{notice.title}</span>
                    <span className="block truncate text-muted-foreground">
                      {notice.description}
                    </span>
                  </TableCell>
                  <TableCell>
                    {NOTICE_CATEGORIES[notice.category]}
                    {notice.isUrgent && ' · Urgente'}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {getPeriod(notice)}
                  </TableCell>
                  <TableCell>
                    <Switch
                      aria-label={`${notice.title}: ativo`}
                      checked={notice.isActive}
                      disabled={isLoading}
                      onChange={(isActive) =>
                        run(
                          () =>
                            saveNotice(notice.id, {
                              ...toNoticeValues(notice),
                              isActive,
                            }),
                          isActive ? 'Aviso ativado' : 'Aviso desativado',
                        )
                      }
                    />
                  </TableCell>
                  <TableCell align="right">
                    <RowActions
                      name={notice.title}
                      isLoading={isLoading}
                      onEdit={() => setEditing(notice)}
                      onDelete={() =>
                        run(() => deleteNotice(notice.id), 'Aviso excluído')
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination {...pagination} />
        </>
      )}
      {editing && (
        <NoticeForm
          notice={editing === 'novo' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
