import { AuditLogTable } from '@/components/admin/audit-log-table'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

const toText = (value: unknown) => (typeof value === 'string' ? value : '')

interface AuditPageProps {
  searchParams: Promise<{ busca?: string; acao?: string; pagina?: string }>
}

export default async function AuditPage({ searchParams }: AuditPageProps) {
  await requirePageAdmin()
  const { busca, acao, pagina } = await searchParams
  const { logs, ...pagination } = await container.audit.list({
    page: Math.max(1, Number.parseInt(toText(pagina), 10) || 1),
    action: toText(acao),
    search: toText(busca).trim(),
  })

  return (
    <PageLayout title="Auditoria" description="Quem fez o quê e quando.">
      <AuditLogTable logs={logs} pagination={pagination} />
    </PageLayout>
  )
}
