import type { UserAccess } from '@/domain/auth/user.types'
import {
  CalendarDays,
  ClipboardList,
  FileCog,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  MessageSquareText,
  ScrollText,
  ShieldCheck,
  Webhook,
} from 'lucide-react'
import { canReview, isAdmin } from '@/domain/auth/permissions'

const everyone = () => true

interface NavLink {
  href: string
  label: string
  Icon: LucideIcon
  canSee: (user: UserAccess) => boolean
}

interface NavGroup {
  label: string
  links: NavLink[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Menu',
    links: [
      {
        href: '/dashboard',
        label: 'Início',
        Icon: LayoutDashboard,
        canSee: everyone,
      },
      {
        href: '/solicitacoes',
        label: 'Solicitações',
        Icon: CalendarDays,
        canSee: everyone,
      },
    ],
  },
  {
    label: 'Administração',
    links: [
      {
        href: '/administracao/reservas',
        label: 'Reservas',
        Icon: ClipboardList,
        canSee: canReview,
      },
      {
        href: '/administracao/formularios',
        label: 'Formulários',
        Icon: FileCog,
        canSee: isAdmin,
      },
      {
        href: '/administracao/mural',
        label: 'Mural de avisos',
        Icon: Megaphone,
        canSee: isAdmin,
      },
      {
        href: '/administracao/comunicados',
        label: 'Comunicados',
        Icon: MessageSquareText,
        canSee: isAdmin,
      },
      {
        href: '/administracao/usuarios',
        label: 'Permissões',
        Icon: ShieldCheck,
        canSee: isAdmin,
      },
      {
        href: '/administracao/webhooks',
        label: 'Webhooks',
        Icon: Webhook,
        canSee: isAdmin,
      },
    ],
  },
  {
    label: 'Auditoria',
    links: [
      {
        href: '/administracao/auditoria',
        label: 'Registros',
        Icon: ScrollText,
        canSee: isAdmin,
      },
    ],
  },
]

const ICONS = new Map(
  NAV_GROUPS.flatMap(({ links }) =>
    links.map(({ href, Icon }) => [href, Icon] as const),
  ),
)

export const getNavIcon = (href: string) => ICONS.get(href)
