import type { UserAccess } from '@/types/user.types'
import type { IconComponent } from '@/components/icons/create-icon'
import {
  AuditIcon,
  CalendarIcon,
  CalendarPlusIcon,
  ClipboardCheckIcon,
  ClockIcon,
  DashboardIcon,
  FormIcon,
  MailIcon,
  MegaphoneIcon,
  MessageIcon,
  ShieldCheckIcon,
  WebhookIcon,
} from '@/components/icons/nav-icons'
import { canReview, isAdmin } from '@/modules/auth/permissions'

const everyone = () => true

interface NavLink {
  href: string
  label: string
  Icon: IconComponent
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
      { href: '/', label: 'Início', Icon: DashboardIcon, canSee: everyone },
      {
        href: '/solicitacoes',
        label: 'Solicitações',
        Icon: CalendarIcon,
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
        Icon: ClipboardCheckIcon,
        canSee: canReview,
      },
      {
        href: '/administracao/formularios',
        label: 'Formulários',
        Icon: FormIcon,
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
        Icon: MegaphoneIcon,
        canSee: isAdmin,
      },
      {
        href: '/administracao/comunicados',
        label: 'Comunicados',
        Icon: MessageIcon,
        canSee: isAdmin,
      },
      {
        href: '/administracao/emails',
        label: 'Templates de e-mail',
        Icon: MailIcon,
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
        Icon: ShieldCheckIcon,
        canSee: isAdmin,
      },
      {
        href: '/administracao/auditoria',
        label: 'Auditoria',
        Icon: AuditIcon,
        canSee: isAdmin,
      },
      {
        href: '/administracao/webhooks',
        label: 'Webhooks',
        Icon: WebhookIcon,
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
        Icon: ClockIcon,
        canSee: isAdmin,
      },
      {
        href: '/administracao/convite',
        label: 'Convite da agenda',
        Icon: CalendarPlusIcon,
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
