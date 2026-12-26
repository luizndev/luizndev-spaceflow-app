import { AppLink } from '@/components/ui/app-link'
import { cn } from '@/lib/utils'

const TABS = [
  { href: '/dashboard', label: 'Gestão', isPersonal: false },
  {
    href: '/dashboard?visao=minhas',
    label: 'Minhas reservas',
    isPersonal: true,
  },
]

export function DashboardTabs({ isPersonal }: { isPersonal: boolean }) {
  return (
    <nav
      aria-label="Visão do início"
      className="flex w-fit gap-1 rounded-lg bg-muted p-1"
    >
      {TABS.map((tab) => (
        <AppLink
          key={tab.href}
          href={tab.href}
          aria-current={tab.isPersonal === isPersonal ? 'page' : undefined}
          className={cn(
            'rounded-md px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50',
            tab.isPersonal === isPersonal
              ? 'bg-background shadow-xs'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {tab.label}
        </AppLink>
      ))}
    </nav>
  )
}
