import type { ReservationForm } from '@/schemas/form-definition.schema'
import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { AppLink } from '@/components/ui/app-link'
import { getPhotoUrl } from '@/modules/forms/form-photos'

interface CategoryCardProps {
  form: ReservationForm
}

export function CategoryCard({
  form: { id, name, description, definition },
}: CategoryCardProps) {
  return (
    <AppLink
      href={`/solicitacoes/nova/${id}`}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card outline-none transition-colors hover:border-foreground/30 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <div className="relative aspect-[8/5] bg-muted">
        <Image
          fill
          sizes="(min-width: 1280px) 30vw, 100vw"
          src={getPhotoUrl(definition.image)}
          alt=""
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h2 className="text-lg font-semibold">{name}</h2>
        <p className="flex-1 text-sm text-muted-foreground">{description}</p>
        <span className="mt-2 flex items-center gap-1.5 text-sm font-medium">
          Solicitar
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </AppLink>
  )
}
