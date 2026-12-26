'use client'

import type { SortGetters } from '@/domain/tables/paging'
import type { Announcement } from '@/domain/notices/notice.types'
import { Eye, Plus } from 'lucide-react'
import { useState } from 'react'
import { AnnouncementContent } from '@/components/notices/announcement-content'
import { EmptyState } from '@/components/reservations/empty-state'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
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
import {
  ANNOUNCEMENT_STATUS,
  type AnnouncementStatus,
  findConflicts,
  getAnnouncementStatus,
} from '@/domain/notices/announcement-period'
import { AUDIENCES } from '@/domain/notices/notice.schema'
import { getToday } from '@/domain/reservations/reservation-dates'
import { useAdminAction } from '@/hooks/use-admin-action'
import { toAnnouncementValues } from '@/hooks/use-announcement-form'
import { useTable } from '@/hooks/use-table'
import { formatPeriod } from '@/lib/format'
import { cn } from '@/lib/utils'
import { deleteAnnouncement, saveAnnouncement } from '@/services/admin.service'
import { AnnouncementForm } from './announcement-form'
import { RowActions } from '../row-actions'

const SORT: SortGetters<Announcement> = {
  title: ({ title }) => title,
  audience: ({ audience }) => AUDIENCES[audience],
  period: ({ startsOn }) => startsOn,
  views: ({ viewCount }) => String(viewCount),
}

const STATUS_DOTS: Record<AnnouncementStatus, string> = {
  NO_AR: 'bg-form-verde',
  AGENDADO: 'bg-form-azul',
  ENCERRADO: 'bg-muted-foreground/50',
  DESATIVADO: 'bg-muted-foreground/50',
}

interface PeriodProps {
  announcement: Announcement
  today: string
}

function Period({ announcement, today }: PeriodProps) {
  const status = getAnnouncementStatus(announcement, today)
  return (
    <>
      <span className="flex items-center gap-2 font-medium">
        <span
          aria-hidden="true"
          className={cn('size-2 rounded-full', STATUS_DOTS[status])}
        />
        {ANNOUNCEMENT_STATUS[status]}
      </span>
      <span className="block text-muted-foreground">
        {formatPeriod(announcement)}
      </span>
    </>
  )
}

function Preview({ announcement }: { announcement: Announcement }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Ver como fica: ${announcement.title}`}
        >
          <Eye />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92svh] overflow-y-auto">
        <AnnouncementContent {...announcement} />
      </DialogContent>
    </Dialog>
  )
}

export function AnnouncementManager({
  announcements,
}: {
  announcements: Announcement[]
}) {
  const [editing, setEditing] = useState<Announcement | 'novo' | null>(null)
  const { isLoading, run } = useAdminAction()
  const { rows, getSortProps, pagination } = useTable(announcements, SORT)
  const today = getToday()

  function setActive(announcement: Announcement, isActive: boolean) {
    if (
      findConflicts({ ...announcement, isActive }, announcements, today)
        .length > 0
    )
      return setEditing({ ...announcement, isActive })
    return run(
      () =>
        saveAnnouncement(announcement.id, {
          ...toAnnouncementValues(announcement),
          isActive,
        }),
      isActive ? 'Comunicado ativado' : 'Comunicado desativado',
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Button
        type="button"
        className="sm:self-end"
        onClick={() => setEditing('novo')}
      >
        <Plus /> Novo comunicado
      </Button>

      {announcements.length === 0 ? (
        <EmptyState
          title="Nenhum comunicado"
          description="Crie uma janela com imagem ou vídeo para professores, editores ou todos."
        />
      ) : (
        <>
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow>
                <TableHead {...getSortProps('title')}>Comunicado</TableHead>
                <TableHead {...getSortProps('audience')}>Quem vê</TableHead>
                <TableHead {...getSortProps('period')}>Período</TableHead>
                <TableHead {...getSortProps('views')}>Já viram</TableHead>
                <TableHead>Ativo</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((announcement) => (
                <TableRow key={announcement.id}>
                  <TableCell className="max-w-sm">
                    <span className="block font-medium">
                      {announcement.title}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      {announcement.description}
                    </span>
                  </TableCell>
                  <TableCell>{AUDIENCES[announcement.audience]}</TableCell>
                  <TableCell>
                    <Period announcement={announcement} today={today} />
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {announcement.viewCount}
                  </TableCell>
                  <TableCell>
                    <Switch
                      aria-label={`${announcement.title}: ativo`}
                      checked={announcement.isActive}
                      disabled={isLoading}
                      onChange={(isActive) => setActive(announcement, isActive)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Preview announcement={announcement} />
                      <RowActions
                        name={announcement.title}
                        isLoading={isLoading}
                        onEdit={() => setEditing(announcement)}
                        onDelete={() =>
                          run(
                            () => deleteAnnouncement(announcement.id),
                            'Comunicado excluído',
                          )
                        }
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination {...pagination} />
        </>
      )}
      {editing && (
        <AnnouncementForm
          announcement={editing === 'novo' ? null : editing}
          others={announcements}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
