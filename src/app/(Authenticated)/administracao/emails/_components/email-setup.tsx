import { MailWarning } from 'lucide-react'

export function EmailSetup({ isConfigured }: { isConfigured: boolean }) {
  if (isConfigured) return null

  return (
    <section
      aria-label="Falta configurar"
      className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
    >
      <MailWarning aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-medium">Os e-mails ainda não estão saindo</p>
        <p className="text-muted-foreground">
          Falta definir RESEND_API_KEY no servidor. O passo a passo está no
          README, em E-mails. Dá para montar e visualizar os templates mesmo
          assim.
        </p>
      </div>
    </section>
  )
}
