import { UserManager } from '@/components/admin/user-manager'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

export default async function UsersPage() {
  const admin = await requirePageAdmin()
  const [users, forms] = await Promise.all([
    container.users.listAll(),
    container.forms.listDefinitions(),
  ])

  return (
    <PageLayout
      title="Permissões"
      description="Quem é professor, editor ou administrador, e quais pedidos cada editor vê."
    >
      <UserManager
        users={users}
        forms={forms.map(({ id, nome }) => ({ id, nome }))}
        currentUserId={admin.id}
      />
    </PageLayout>
  )
}
