import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { AnnouncementDialog } from '@/components/notices/announcement-dialog'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { requirePageUser } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function PortalLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await requirePageUser()
  const announcements = await container.listPendingAnnouncements(user)
  const isSidebarOpen =
    (await cookies()).get('sidebar_state')?.value !== 'false'

  return (
    <SidebarProvider defaultOpen={isSidebarOpen}>
      <AppSidebar user={user} />
      <SidebarInset className="min-w-0 gap-3 bg-transparent p-3 md:pl-0">
        {children}
      </SidebarInset>
      <AnnouncementDialog announcements={announcements} />
    </SidebarProvider>
  )
}
