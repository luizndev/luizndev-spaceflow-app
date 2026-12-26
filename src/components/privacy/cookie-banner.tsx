'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useCookieConsent } from '@/hooks/use-cookie-consent'

export function CookieBanner() {
  const { isAsking, choose } = useCookieConsent()
  if (!isAsking) return null

  return (
    <section
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-50 rounded-xl border bg-card p-5 text-sm shadow-lg sm:left-auto sm:max-w-md"
    >
      <h2 className="font-semibold">Podemos medir o uso do SpaceFlow?</h2>
      <p className="mt-2 leading-relaxed text-muted-foreground">
        Os cookies essenciais mantêm você conectado e não podem ser desligados.
        Os de medição, do Google Analytics, mostram quais telas são mais usadas
        e só entram se você aceitar. Veja a{' '}
        <Link
          href="/privacidade#cookies"
          className="font-medium text-foreground underline underline-offset-4"
        >
          política de privacidade
        </Link>
        .
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => choose('recusado')}
        >
          Recusar
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => choose('aceito')}
        >
          Aceitar
        </Button>
      </div>
    </section>
  )
}
