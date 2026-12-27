'use client'

import { usePathname } from 'next/navigation'
import { AppLink } from '@/components/ui/app-link'
import { getNavIcon } from '@/constants/nav-links.constants'

export interface BreadcrumbLink {
  label: string
  href: string
}

const HOME: BreadcrumbLink = { label: 'Início', href: '/' }

function Crumb({ href, label }: BreadcrumbLink) {
  const Icon = getNavIcon(href)

  return (
    <span className="flex min-w-0 items-center gap-2">
      {Icon && <Icon aria-hidden="true" className="size-4.5 shrink-0" />}
      <span className="truncate">{label}</span>
    </span>
  )
}

interface BreadcrumbsProps {
  parents?: BreadcrumbLink[]
  current: string
}

export function Breadcrumbs({ parents = [], current }: BreadcrumbsProps) {
  const pathname = usePathname()
  const links = pathname === HOME.href ? [] : [HOME, ...parents]

  return (
    <nav
      aria-label="Caminho da página"
      className="min-w-0 text-[0.9375rem] font-medium tracking-[-0.01em]"
    >
      <ol className="flex items-center gap-2.5">
        {links.map(({ label, href }) => (
          <li
            key={href}
            className="hidden shrink-0 items-center gap-2.5 text-muted-foreground after:text-muted-foreground/60 after:content-['/'] md:flex"
          >
            <AppLink
              href={href}
              className="transition-colors hover:text-foreground"
            >
              <Crumb href={href} label={label} />
            </AppLink>
          </li>
        ))}
        <li
          aria-current="page"
          className="min-w-0 font-semibold text-foreground"
        >
          <Crumb href={pathname} label={current} />
        </li>
      </ol>
    </nav>
  )
}
