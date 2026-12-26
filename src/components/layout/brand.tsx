import Image from 'next/image'
import { cn } from '@/lib/utils'

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-0.5', className)}>
      <Image
        width={36}
        height={36}
        src="/spaceflow.svg"
        alt=""
        priority
        className="shrink-0"
      />
      <span className="text-[1.375rem] font-semibold leading-none tracking-[-0.03em] text-foreground/85 group-data-[collapsible=icon]:hidden">
        SpaceFlow
      </span>
    </span>
  )
}
