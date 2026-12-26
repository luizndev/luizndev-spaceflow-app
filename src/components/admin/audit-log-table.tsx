'use client'

import type { AuditLogEntry } from '@/domain/audit/audit.types'
import { Search } from 'lucide-react'
import { debounce, parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import { EmptyState } from '@/components/reservations/empty-state'
import { Field, SelectField } from '@/components/reservations/form-field'
import { Input } from '@/components/ui/input'
import { Pagination, type PaginationProps } from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  AUDIT_ACTIONS,
  getActionLabel,
} from '@/domain/audit/audit-actions.constants'
import { formatDateTime } from '@/lib/format'

const ALL = 'todas'
const ACTION_GROUPS = [
  {
    label: 'Ações',
    options: [
      { value: ALL, label: 'Todas' },
      ...Object.entries(AUDIT_ACTIONS).map(([value, label]) => ({
        value,
        label,
      })),
    ],
  },
]
const PARSERS = {
  busca: parseAsString.withDefault(''),
  acao: parseAsString.withDefault(''),
  pagina: parseAsInteger,
}

interface AuditLogTableProps {
  logs: AuditLogEntry[]
  pagination: Omit<PaginationProps, 'onChange'>
}

export function AuditLogTable({ logs, pagination }: AuditLogTableProps) {
  const [{ busca, acao }, setQuery] = useQueryStates(PARSERS, {
    shallow: false,
  })

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_18rem]">
        <Field id="busca" label="Pesquisa">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="busca"
              type="search"
              placeholder="Pessoa, e-mail, código ou nome"
              value={busca}
              onChange={(event) =>
                setQuery(
                  { busca: event.target.value || null, pagina: null },
                  { limitUrlUpdates: debounce(300) },
                )
              }
              className="pl-9"
            />
          </div>
        </Field>
        <SelectField
          id="acao"
          label="Ação"
          value={acao || ALL}
          groups={ACTION_GROUPS}
          onChange={(value) =>
            setQuery({ acao: value === ALL ? null : value, pagina: null })
          }
        />
      </div>
      {logs.length === 0 ? (
        <EmptyState
          title="Nada registrado com esses filtros"
          description="Mude a pesquisa ou a ação."
        />
      ) : (
        <>
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                {['Quando', 'Quem', 'O que fez', 'Em quê'].map((label) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </TableCell>
                  <TableCell>
                    <span className="block font-medium">{log.actorName}</span>
                    <span className="block text-muted-foreground">
                      {log.actorEmail}
                    </span>
                  </TableCell>
                  <TableCell>{getActionLabel(log.action)}</TableCell>
                  <TableCell>
                    <span className="block font-medium">{log.target}</span>
                    <span className="block text-muted-foreground">
                      {log.details}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination
            {...pagination}
            onChange={(page) => setQuery({ pagina: page })}
          />
        </>
      )}
    </div>
  )
}
