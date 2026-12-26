'use client'

import type { Shift } from '@/types/shift.types'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAdminAction } from '@/hooks/use-admin-action'
import { formatPeriod } from '@/modules/shifts/shifts'
import { deleteShift, saveShift } from '@/services/admin.service'
import { RowActions } from '../../_components/row-actions'
import { ShiftForm, toShiftValues } from './shift-form'

export function ShiftManager({ shifts }: { shifts: Shift[] }) {
  const [editing, setEditing] = useState<Shift | 'novo' | null>(null)
  const { isLoading, run } = useAdminAction()

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Button
        type="button"
        onClick={() => setEditing('novo')}
        className="self-end"
      >
        <Plus /> Novo turno
      </Button>
      <Table className="min-w-[520px]">
        <TableHeader>
          <TableRow>
            <TableHead>Turno</TableHead>
            <TableHead>Horário</TableHead>
            <TableHead>Ativo</TableHead>
            <TableHead>
              <span className="sr-only">Ações</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shifts.map((shift) => (
            <TableRow key={shift.id}>
              <TableCell className="font-medium">{shift.name}</TableCell>
              <TableCell className="tabular-nums">
                {formatPeriod(shift)}
              </TableCell>
              <TableCell>
                <Switch
                  aria-label={`${shift.name}: ativo`}
                  checked={shift.isActive}
                  disabled={isLoading}
                  onChange={(isActive) =>
                    run(
                      () =>
                        saveShift(shift.id, {
                          ...toShiftValues(shift),
                          isActive,
                        }),
                      isActive ? 'Turno ativado' : 'Turno desativado',
                    )
                  }
                />
              </TableCell>
              <TableCell align="right">
                <RowActions
                  name={shift.name}
                  isLoading={isLoading}
                  onEdit={() => setEditing(shift)}
                  onDelete={() =>
                    run(() => deleteShift(shift.id), 'Turno excluído')
                  }
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {editing && (
        <ShiftForm
          shift={editing === 'novo' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
