import type { ReactNode } from 'react'

export function FormTimeline({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-w-0 flex-col gap-6 pl-9 md:pl-14">
      {children}
    </div>
  )
}
