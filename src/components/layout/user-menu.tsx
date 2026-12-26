'use client'

import { getErrorMessage } from '@/lib/errors'
import type { SessionUser } from '@/domain/auth/user.types'
import {
  CalendarDays,
  CalendarPlus,
  ChevronsUpDown,
  LogOut,
  ShieldCheck,
} from 'lucide-react'
import { AppLink } from '@/components/ui/app-link'
import { useNavigation } from '@/hooks/use-navigation'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { getInitials } from '@/lib/names'
import { logout } from '@/services/auth.service'

function UserSummary({ user }: { user: SessionUser }) {
  return (
    <>
      <Avatar className="size-8 rounded-lg">
        {user.photoUrl && (
          <AvatarImage src={user.photoUrl} alt="" className="object-cover" />
        )}
        <AvatarFallback className="rounded-lg">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {user.jobTitle || user.email}
        </span>
      </div>
    </>
  )
}

export function UserMenu({ user }: { user: SessionUser }) {
  const navigation = useNavigation()
  const { isMobile, setOpenMobile } = useSidebar()
  const closeOnMobile = () => setOpenMobile(false)

  async function handleLogout() {
    try {
      await logout()
      navigation.push('/login')
      navigation.refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              aria-label="Menu do perfil"
              className="cursor-pointer data-[state=open]:bg-sidebar-accent"
            >
              <UserSummary user={user} />
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isMobile ? 'top' : 'right'}
            align="end"
            sideOffset={8}
            className="w-64 rounded-lg"
          >
            <DropdownMenuLabel className="flex items-center gap-2 font-normal">
              <UserSummary user={user} />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <AppLink href="/solicitacoes" onClick={closeOnMobile}>
                <CalendarDays /> Minhas solicitações
              </AppLink>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <AppLink href="/solicitacoes/nova" onClick={closeOnMobile}>
                <CalendarPlus /> Nova solicitação
              </AppLink>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <AppLink href="/meus-dados" onClick={closeOnMobile}>
                <ShieldCheck /> Privacidade e meus dados
              </AppLink>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
              <LogOut /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
