import { WebhookManager } from '@/components/admin/webhooks/webhook-manager'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function WebhooksPage() {
  const admin = await requirePageAdmin()
  const webhooks = await container.webhooks.listAll()

  return (
    <PageLayout
      title="Webhooks"
      description="Avise outros sistemas quando algo acontecer no SpaceFlow."
    >
      <WebhookManager webhooks={webhooks} currentUserId={admin.id} />
    </PageLayout>
  )
}
