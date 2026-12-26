import type { UserAccess } from '@/types/user.types'
import {
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  FileCog,
  LayoutDashboard,
  type LucideIcon,
  Megaphone,
  MessageSquareText,
  ScrollText,
  ShieldCheck,
  SunMoon,
  Webhook,
} from 'lucide-react'
import { canReview, isAdmin } from '@/modules/auth/permissions'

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
      { href: '/', label: 'Início', Icon: LayoutDashboard, canSee: everyone },
      {
        href: '/solicitacoes',
        label: 'Solicitações',
        Icon: CalendarDays,
        canSee: everyone,
      },
    ],
  },
  {
    label: 'Reservas',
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
    ],
  },
  {
    label: 'Comunicação',
    links: [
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
    ],
  },
  {
    label: 'Controle',
    links: [
      {
        href: '/administracao/usuarios',
        label: 'Permissões',
        Icon: ShieldCheck,
        canSee: isAdmin,
      },
      {
        href: '/administracao/auditoria',
        label: 'Auditoria',
        Icon: ScrollText,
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
    label: 'Configurações',
    links: [
      {
        href: '/administracao/turnos',
        label: 'Turnos',
        Icon: SunMoon,
        canSee: isAdmin,
      },
      {
        href: '/administracao/convite',
        label: 'Convite da agenda',
        Icon: CalendarPlus,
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

export const isCurrentPage = (pathname: string, href: string) =>
  href === '/' ? pathname === href : pathname.startsWith(href)
