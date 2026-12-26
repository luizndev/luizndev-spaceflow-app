import { NoticeManager } from '@/components/admin/notice-manager'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function NoticesPage() {
  await requirePageAdmin()
  const [notices, isBoardActive] = await Promise.all([
    container.notices.listAll(),
    container.notices.isBoardActive(),
  ])

  return (
    <PageLayout
      title="Mural de avisos"
      description="Os cinco primeiros aparecem na tela inicial: urgentes e, depois, os mais novos."
    >
      <NoticeManager notices={notices} isBoardActive={isBoardActive} />
    </PageLayout>
  )
}
