import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Carregando"
      className="flex flex-1 flex-col gap-6 rounded-xl border bg-background p-4 md:p-10"
    >
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}
