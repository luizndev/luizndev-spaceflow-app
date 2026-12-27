import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'

const SLOT =
  'flex aspect-[3/4] w-20 items-center justify-center rounded-xl text-6xl font-semibold tracking-[-0.04em] sm:w-28 sm:text-8xl'

export function NotFoundMessage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <div aria-hidden="true" className="flex items-center gap-3">
        <span className={`${SLOT} bg-primary text-primary-foreground`}>4</span>
        <span
          className={`${SLOT} border-2 border-dashed border-primary/40 text-primary/40`}
        >
          0
        </span>
        <span className={`${SLOT} bg-primary text-primary-foreground`}>4</span>
      </div>
      <div>
        <h1 className="text-3xl leading-[1.08] tracking-[-0.035em] text-balance md:text-[2.75rem]">
          Esse espaço não existe
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
          O endereço pode estar errado, ou a página mudou de lugar.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild>
          <AppLink href="/">Ir para o início</AppLink>
        </Button>
        <Button asChild variant="outline">
          <AppLink href="/solicitacoes">Ver minhas solicitações</AppLink>
        </Button>
      </div>
    </div>
  )
}
