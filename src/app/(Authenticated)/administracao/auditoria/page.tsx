import { AuditLogTable } from './_components/audit-log-table'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

const toText = (value: unknown) => (typeof value === 'string' ? value : '')

interface AuditPageProps {
  searchParams: Promise<{ search?: string; action?: string; page?: string }>
}

export default async function AuditPage({ searchParams }: AuditPageProps) {
  await requirePageAdmin()
  const { search, action, page } = await searchParams
  const { logs, ...pagination } = await container.audit.list({
    page: Math.max(1, Number.parseInt(toText(page), 10) || 1),
    action: toText(action),
    search: toText(search).trim(),
  })

  return (
    <PageLayout title="Auditoria" description="Quem fez o quê e quando.">
      <AuditLogTable logs={logs} pagination={pagination} />
    </PageLayout>
  )
}
