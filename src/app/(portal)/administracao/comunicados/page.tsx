import { AnnouncementManager } from '@/components/admin/announcements/announcement-manager'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function AnnouncementsPage() {
  await requirePageAdmin()

  return (
    <PageLayout
      title="Comunicados"
      description="Janelas com imagem ou vídeo que abrem quando a pessoa entra no SpaceFlow."
    >
      <AnnouncementManager
        announcements={await container.announcements.listAll()}
      />
    </PageLayout>
  )
}
