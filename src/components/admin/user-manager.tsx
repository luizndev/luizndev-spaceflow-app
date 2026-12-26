'use client'

import type { SortGetters } from '@/domain/tables/paging'
import type { ManagedUser } from '@/domain/auth/user.types'
import { Check, Minus, Pencil, Search } from 'lucide-react'
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import { useState } from 'react'
import { EmptyState } from '@/components/reservations/empty-state'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Pagination } from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAdminAction } from '@/hooks/use-admin-action'
import { ROLE_LABELS } from '@/domain/auth/permissions'
import { useTable } from '@/hooks/use-table'
import { formatDateTime } from '@/lib/format'
import { matchesWords } from '@/lib/search'
import { saveUserAccess } from '@/services/admin.service'
import { UserAccessForm } from './user-access-form'

const SEARCH = { busca: parseAsString.withDefault(''), pagina: parseAsInteger }
const SORT: SortGetters<ManagedUser> = {
  name: ({ name }) => name,
  role: ({ role }) => ROLE_LABELS[role],
  login: ({ lastLoginAt }) => lastLoginAt?.toISOString() ?? '',
}

interface FormAccessProps {
  user: ManagedUser
  form: { id: string; nome: string }
  canEdit: boolean
}

function FormAccess({ user, form, canEdit }: FormAccessProps) {
  const { isLoading, run } = useAdminAction()
  const hasAccess = user.role === 'ADMIN' || user.formIds.includes(form.id)

  if (user.role !== 'EDITOR' || !canEdit) {
    const Icon = hasAccess ? Check : Minus
    return (
      <>
        <Icon
          aria-hidden="true"
          className={
            hasAccess ? 'size-4 text-primary' : 'size-4 text-muted-foreground'
          }
        />
        <span className="sr-only">{hasAccess ? 'Vê e decide' : 'Não vê'}</span>
      </>
    )
  }

  const formIds = hasAccess
    ? user.formIds.filter((id) => id !== form.id)
    : [...user.formIds, form.id]
  return (
    <Switch
      checked={hasAccess}
      disabled={isLoading}
      aria-label={`${user.name} vê os pedidos de ${form.nome}`}
      onChange={() =>
        run(
          () => saveUserAccess(user.id, { role: user.role, formIds }),
          hasAccess ? `${form.nome} retirado` : `${form.nome} liberado`,
        )
      }
    />
  )
}

interface UserManagerProps {
  users: ManagedUser[]
  forms: { id: string; nome: string }[]
  currentUserId: string
}

export function UserManager({ users, forms, currentUserId }: UserManagerProps) {
  const [editing, setEditing] = useState<ManagedUser | null>(null)
  const [{ busca }, setSearch] = useQueryStates(SEARCH)
  const results = users.filter(({ name, email, role, jobTitle }) =>
    matchesWords([name, email, ROLE_LABELS[role], jobTitle], busca),
  )
  const { rows, getSortProps, pagination } = useTable(results, SORT)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="relative sm:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Pesquisar usuário"
          placeholder="Nome, e-mail, cargo ou papel"
          value={busca}
          onChange={(event) =>
            setSearch({ busca: event.target.value || null, pagina: null })
          }
          className="pl-9"
        />
      </div>
      {results.length === 0 ? (
        <EmptyState
          title="Ninguém encontrado"
          description="A pessoa aparece aqui depois do primeiro login com a Microsoft."
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Cada coluna de formulário diz quem vê e decide os pedidos dele. Vale
            na hora para o início e para a lista de reservas da pessoa.
          </p>
          <Table className="min-w-[960px]">
            <TableHeader>
              <TableRow>
                <TableHead {...getSortProps('name')}>Nome</TableHead>
                <TableHead {...getSortProps('role')}>Papel</TableHead>
                {forms.map(({ id, nome }) => (
                  <TableHead key={id}>{nome}</TableHead>
                ))}
                <TableHead {...getSortProps('login')}>Último acesso</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <span className="block font-medium">{user.name}</span>
                    <span className="block text-muted-foreground">
                      {user.email}
                    </span>
                  </TableCell>
                  <TableCell>{ROLE_LABELS[user.role]}</TableCell>
                  {forms.map((form) => (
                    <TableCell key={form.id}>
                      <FormAccess
                        user={user}
                        form={form}
                        canEdit={user.id !== currentUserId}
                      />
                    </TableCell>
                  ))}
                  <TableCell className="tabular-nums">
                    {user.lastLoginAt
                      ? formatDateTime(user.lastLoginAt)
                      : 'Nunca'}
                  </TableCell>
                  <TableCell align="right">
                    {user.id === currentUserId ? (
                      <span className="text-muted-foreground">Você</span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Editar o acesso de ${user.name}`}
                        onClick={() => setEditing(user)}
                      >
                        <Pencil /> Acesso
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination {...pagination} />
        </>
      )}
      {editing && (
        <UserAccessForm
          user={editing}
          forms={forms}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
