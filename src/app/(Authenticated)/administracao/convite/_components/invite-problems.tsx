'use client'

import type { CalendarProblem } from '@/types/calendar.types'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAdminAction } from '@/hooks/use-admin-action'
import { resendInvite } from '@/services/admin.service'
import { formatData } from '@/utils/format'

export function InviteProblems({ problems }: { problems: CalendarProblem[] }) {
  const { isLoading, run } = useAdminAction()
  if (problems.length === 0) return null

  return (
    <section aria-labelledby="problemas" className="flex flex-col gap-3">
      <h2 id="problemas" className="text-lg font-semibold tracking-[-0.02em]">
        Convites que não saíram
      </h2>
      <ul className="divide-y rounded-xl border bg-card">
        {problems.map(({ token, ambiente, data, status, error }) => (
          <li
            key={token}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium">
                {token} · {ambiente}, {formatData(data)}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {status === 'PENDENTE' ? 'Aguardando o envio.' : error}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Enviar de novo o convite de ${token}`}
              disabled={isLoading}
              onClick={() =>
                run(() => resendInvite(token), 'Agenda atualizada')
              }
            >
              <RotateCcw /> Enviar de novo
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
