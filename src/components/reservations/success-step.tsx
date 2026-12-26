import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'

const STROKE =
  'animate-draw fill-none stroke-current [stroke-dasharray:1_2] [stroke-linecap:round] [stroke-linejoin:round]'
const RISE =
  'animate-in fade-in-0 slide-in-from-bottom-3 fill-mode-both duration-500'

function AnimatedCheck() {
  return (
    <svg
      viewBox="0 0 64 64"
      strokeWidth="4"
      aria-hidden="true"
      className="size-20 text-green-600 dark:text-green-500"
    >
      <circle
        cx="32"
        cy="32"
        r="28"
        pathLength="1"
        className={`${STROKE} origin-center animate-draw-turning`}
      />
      <path
        d="M20 33l8.5 8.5L45 25"
        pathLength="1"
        className={`${STROKE} [animation-delay:600ms] [animation-duration:300ms]`}
      />
    </svg>
  )
}

export function SuccessStep({ token }: { token: string }) {
  const [prefix, code] = token.split('-')

  return (
    <div className="flex flex-col items-center gap-4 pb-2 pt-6 text-center">
      <AnimatedCheck />
      <DialogTitle
        className={`${RISE} text-2xl font-medium tracking-[-0.03em] delay-300`}
      >
        Recebemos seu pedido!
      </DialogTitle>
      <CopyButton
        value={token}
        label="Copiar o código"
        className={`${RISE} delay-400`}
      >
        <span className="text-muted-foreground">{prefix}-</span>
        {code}
      </CopyButton>
      <DialogDescription
        className={`${RISE} max-w-sm leading-relaxed delay-500`}
      >
        Entraremos em contato em até 72 horas úteis ou, se for uma solicitação
        da área de TI, com até 1 semana de antecedência da reserva. Você
        acompanha o andamento em Solicitações.
      </DialogDescription>
      <div
        className={`${RISE} mt-2 flex w-full flex-col gap-2 delay-600 sm:flex-row sm:justify-center`}
      >
        <Button asChild>
          <AppLink href="/solicitacoes">Ver solicitações</AppLink>
        </Button>
        <Button asChild variant="outline">
          <AppLink href="/dashboard">Ir para o início</AppLink>
        </Button>
      </div>
    </div>
  )
}
