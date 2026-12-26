import { Plus } from 'lucide-react'
import { EmailSetup } from './_components/email-setup'
import { TemplateGallery } from './_components/template-gallery'
import { PageLayout } from '@/components/layout/page-layout'
import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'
import { requirePageAdmin } from '@/server/auth/session'
import { env } from '@/server/config/env'
import { container } from '@/server/container'

export default async function EmailTemplatesPage() {
  await requirePageAdmin()
  const [templates, forms] = await Promise.all([
    container.emailTemplates.listAll(),
    container.forms.listAll(),
  ])

  return (
    <PageLayout
      title="Templates de e-mail"
      description="O que o SpaceFlow envia para as pessoas, e em que momento."
      actions={
        <Button asChild>
          <AppLink href="/administracao/emails/novo">
            <Plus /> Novo template
          </AppLink>
        </Button>
      }
    >
      <EmailSetup isConfigured={Boolean(env.email.apiKey)} />
      <TemplateGallery
        templates={templates}
        formNames={Object.fromEntries(forms.map(({ id, name }) => [id, name]))}
      />
    </PageLayout>
  )
}
