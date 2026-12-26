import type { ManagedUser } from '@/types/user.types'
import { InfoTip } from '@/components/ui/info-tip'
import { fitNames } from '@/utils/fit-names'

const CHIP = 'rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium'

interface FormAccessProps {
  user: ManagedUser
  forms: { id: string; name: string }[]
}

export function FormAccess({ user, forms }: FormAccessProps) {
  if (user.role === 'ADMIN') return <span className={CHIP}>Todos</span>
  if (user.role === 'PROFESSOR')
    return <span className="text-muted-foreground">Só os próprios pedidos</span>

  const names = forms
    .filter(({ id }) => user.formIds.includes(id))
    .map(({ name }) => name)
  if (names.length === 0)
    return (
      <span className="text-amber-700 dark:text-amber-400">
        Nenhum formulário
      </span>
    )

  const { visible, hiddenCount } = fitNames(names)
  return (
    <div className="flex items-center gap-1.5">
      {visible.map((name) => (
        <span key={name} title={name} className={`${CHIP} max-w-56 truncate`}>
          {name}
        </span>
      ))}
      {hiddenCount > 0 && (
        <InfoTip
          label={`Mais ${hiddenCount} formulários de ${user.name}`}
          trigger={`+${hiddenCount}`}
          className={CHIP}
        >
          <p className="font-medium">Vê e decide os pedidos de:</p>
          <ul className="mt-1 max-h-60 list-disc overflow-y-auto pl-4">
            {names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </InfoTip>
      )}
    </div>
  )
}
