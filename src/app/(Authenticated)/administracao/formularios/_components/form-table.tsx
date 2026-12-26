import { Pencil } from 'lucide-react'
import { FORM_COLOR_CLASSES } from '@/constants/form-colors.constants'
import { AppLink } from '@/components/ui/app-link'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { type ReservationForm } from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import { cn } from '@/utils/cn'

export function FormTable({
  forms,
}: {
  forms: (ReservationForm & { _count: { reservations: number } })[]
}) {
  return (
    <Table className="min-w-[640px]">
      <TableHeader>
        <TableRow>
          {['Formulário', 'Campos', 'Pedidos', 'Situação'].map((label) => (
            <TableHead key={label}>{label}</TableHead>
          ))}
          <TableHead>
            <span className="sr-only">Ações</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {forms.map(
          ({ id, name, description, definition, isActive, _count }) => (
            <TableRow key={id}>
              <TableCell className="max-w-md">
                <span className="flex items-center gap-2 font-medium">
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      FORM_COLOR_CLASSES[definition.color],
                    )}
                  />
                  {name}
                </span>
                <span className="block truncate text-muted-foreground">
                  {description}
                </span>
              </TableCell>
              <TableCell className="tabular-nums">
                {getFields(definition).length}
              </TableCell>
              <TableCell className="tabular-nums">
                {_count.reservations}
              </TableCell>
              <TableCell>{isActive ? 'Ativo' : 'Desativado'}</TableCell>
              <TableCell align="right">
                <Button asChild variant="ghost" size="icon">
                  <AppLink
                    href={`/administracao/formularios/${id}`}
                    aria-label={`Editar ${name}`}
                    className="inline-flex"
                  >
                    <Pencil />
                  </AppLink>
                </Button>
              </TableCell>
            </TableRow>
          ),
        )}
      </TableBody>
    </Table>
  )
}
