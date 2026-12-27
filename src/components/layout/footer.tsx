import { AppLink } from '@/components/ui/app-link'
import { CookieSettingsButton } from '@/components/privacy/cookie-settings-button'
import Image from 'next/image'
import {
  RiDiscordFill,
  RiGithubFill,
  RiInstagramFill,
  RiLinkedinFill,
  RiMailFill,
} from 'react-icons/ri'

const SOCIAL_LINKS = [
  { label: 'GitHub', Icon: RiGithubFill, href: 'https://github.com/luizndev' },
  {
    label: 'Instagram',
    Icon: RiInstagramFill,
    href: 'https://instagram.com/luizn.dev',
  },
  {
    label: 'LinkedIn',
    Icon: RiLinkedinFill,
    href: 'https://www.linkedin.com/in/luizndev/',
  },
  {
    label: 'Discord',
    Icon: RiDiscordFill,
    href: 'https://discord.gg/hqVyRzNwMx',
  },
  { label: 'E-mail', Icon: RiMailFill, href: 'mailto:contato@luizndev.com.br' },
]

export function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6 text-sm text-muted-foreground">
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
        © {new Date().getFullYear()} SpaceFlow. Desenvolvido e mantido por
        <a
          href="https://luizndev.com.br"
          target="_blank"
          rel="noreferrer"
          className="transition-opacity hover:opacity-70"
        >
          <Image
            width={165}
            height={33}
            src="/luizndev.svg"
            alt="LuiznDev"
            className="h-4 w-auto brightness-0 dark:invert"
          />
        </a>
      </p>
      <AppLink
        href="/privacidade"
        className="underline-offset-4 hover:underline"
      >
        Política de privacidade
      </AppLink>
      <CookieSettingsButton />
      <ul className="flex">
        {SOCIAL_LINKS.map(({ label, Icon, href }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="block rounded-md p-2 transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              <Icon className="size-[1.125rem]" />
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
