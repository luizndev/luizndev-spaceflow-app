import { notFound } from 'next/navigation'
import { EmailEditor } from '../_components/email-editor/email-editor'
import { PageLayout } from '@/components/layout/page-layout'
import { requirePageAdmin } from '@/server/auth/session'
import { container } from '@/server/container'

interface EditEmailTemplatePageProps {
  params: Promise<{ id: string }>
}

export default async function EditEmailTemplatePage({
  params,
}: EditEmailTemplatePageProps) {
  await requirePageAdmin()
  const [saved, forms] = await Promise.all([
    container.emailTemplates.findById((await params).id),
    container.forms.listDefinitions(),
  ])
  if (!saved) notFound()
  const {
    id,
    name,
    trigger,
    formIds,
    subject,
    preheader,
    isActive,
    design,
    html,
  } = saved

  return (
    <PageLayout
      parents={[
        { label: 'Templates de e-mail', href: '/administracao/emails' },
      ]}
      title="Editar template"
      breadcrumb={name}
      description="Clique num bloco para mudar. As mudanças valem para os próximos envios."
    >
      <EmailEditor
        key={id}
        id={id}
        template={{
          name,
          trigger,
          formIds,
          subject,
          preheader,
          isActive,
          design,
          html,
        }}
        forms={forms}
      />
    </PageLayout>
  )
}
