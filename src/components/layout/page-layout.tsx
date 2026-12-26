import type { ReactNode } from 'react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { type BreadcrumbLink, Breadcrumbs } from './breadcrumbs'
import { ThemeToggle } from './theme-toggle'

interface PageLayoutProps {
  title: string
  description: string
  breadcrumb?: string
  parents?: BreadcrumbLink[]
  actions?: ReactNode
  children: ReactNode
}

export function PageLayout({
  title,
  description,
  breadcrumb = title,
  parents,
  actions,
  children,
}: PageLayoutProps) {
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-3 px-2 md:pl-4">
        <SidebarTrigger className="shrink-0 md:hidden" />
        <Breadcrumbs parents={parents} current={breadcrumb} />
        <ThemeToggle variant="ghost" className="ml-auto shrink-0" />
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-8 rounded-xl border bg-background p-4 pt-8 md:p-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl leading-[1.08] tracking-[-0.035em] md:text-[2.75rem]">
              {title}
            </h1>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
          {actions && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {actions}
            </div>
          )}
        </div>
        {children}
      </div>
    </>
  )
}
