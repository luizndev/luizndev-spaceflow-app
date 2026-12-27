'use client'

import type { SortGetters } from '@/utils/paging'
import type { ManagedUser } from '@/types/user.types'
import { Pencil, Search } from 'lucide-react'
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import { useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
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
import { ROLE_LABELS } from '@/constants/roles.constants'
import { useTable } from '@/hooks/use-table'
import { formatDateTime } from '@/utils/format'
import { matchesWords } from '@/utils/search'
import { FormAccess } from './form-access'
import { UserAccessForm } from './user-access-form'

const SEARCH = { search: parseAsString.withDefault(''), page: parseAsInteger }
const SORT: SortGetters<ManagedUser> = {
  name: ({ name }) => name,
  role: ({ role }) => ROLE_LABELS[role],
  login: ({ lastLoginAt }) => lastLoginAt?.toISOString() ?? '',
}

interface UserManagerProps {
  users: ManagedUser[]
  forms: { id: string; name: string }[]
  currentUserId: string
}

export function UserManager({ users, forms, currentUserId }: UserManagerProps) {
  const [editing, setEditing] = useState<ManagedUser | null>(null)
  const [{ search }, setSearch] = useQueryStates(SEARCH)
  const results = users.filter(({ name, email, role, jobTitle }) =>
    matchesWords([name, email, ROLE_LABELS[role], jobTitle], search),
  )
  const { rows, getSortProps, pagination } = useTable(results, SORT)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="relative sm:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Pesquisar usuário"
          placeholder="Nome, e-mail, cargo ou nível de acesso"
          value={search}
          onChange={(event) =>
            setSearch({ search: event.target.value || null, page: null })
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
            O editor vê e decide os pedidos dos formulários dele. A mudança vale
            na hora no início e na lista de reservas da pessoa.
          </p>
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead {...getSortProps('name')}>Nome</TableHead>
                <TableHead {...getSortProps('role')}>Nível de acesso</TableHead>
                <TableHead>Formulários que pode ver</TableHead>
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
                  <TableCell>
                    <FormAccess user={user} forms={forms} />
                  </TableCell>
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
