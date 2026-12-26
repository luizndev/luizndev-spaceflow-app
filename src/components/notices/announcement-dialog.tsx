'use client'

import type { Announcement } from '@/domain/notices/notice.types'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { markAsSeen } from '@/services/announcement.service'
import { AnnouncementContent } from './announcement-content'

const MANAGER_PATH = '/administracao/comunicados'

export function AnnouncementDialog({
  announcements,
}: {
  announcements: Announcement[]
}) {
  const pathname = usePathname()
  const [closedIds, setClosedIds] = useState<string[]>([])
  const [current] = announcements.filter(({ id }) => !closedIds.includes(id))
  if (!current || pathname === MANAGER_PATH) return null

  function close() {
    setClosedIds((ids) => [...ids, current.id])
    markAsSeen(current.id).catch(() => {})
  }

  return (
    <Dialog
      key={current.id}
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) close()
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[92svh] overflow-y-auto"
      >
        <AnnouncementContent {...current} />
        <Button type="button" className="h-10" onClick={close}>
          Entendi
        </Button>
      </DialogContent>
    </Dialog>
  )
}
