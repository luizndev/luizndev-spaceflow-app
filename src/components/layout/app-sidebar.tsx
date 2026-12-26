'use client'

import type { SessionUser } from '@/types/user.types'
import { AppLink } from '@/components/ui/app-link'
import { usePathname } from 'next/navigation'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Brand } from './brand'
import { isCurrentPage, NAV_GROUPS } from '@/constants/nav-links.constants'
import { SidebarHandle } from './sidebar-handle'
import { UserMenu } from './user-menu'
import { cn } from '@/utils/cn'

export function AppSidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  const closeOnMobile = () => setOpenMobile(false)
  const groups = NAV_GROUPS.map(({ label, links }) => ({
    label,
    links: links.filter(({ canSee }) => canSee(user)),
  })).filter(({ links }) => links.length > 0)

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader className="items-start px-4 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <AppLink
          href="/"
          onClick={closeOnMobile}
          aria-label="SpaceFlow, início"
        >
          <Brand />
        </AppLink>
      </SidebarHeader>

      <SidebarContent>
        {groups.map(({ label: group, links }) => (
          <SidebarGroup key={group}>
            <SidebarGroupLabel>{group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {links.map(({ href, label, Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      asChild
                      size="md"
                      tooltip={label}
                      isActive={isCurrentPage(pathname, href)}
                    >
                      <AppLink href={href} onClick={closeOnMobile}>
                        <Icon
                          className={cn(
                            'size-4.5!',
                            isCurrentPage(pathname, href) && 'text-primary',
                          )}
                        />
                        <span>{label}</span>
                      </AppLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t">
        <UserMenu user={user} />
      </SidebarFooter>
      <SidebarHandle />
    </Sidebar>
  )
}
