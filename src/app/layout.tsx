import { env } from '@/server/config/env'
import { CookieConsentProvider } from '@/hooks/use-cookie-consent'
import { CONSENT_COOKIE, parseConsent } from '@/modules/privacy/cookie-consent'
import { GoogleAnalytics } from '@/components/privacy/google-analytics'
import { CookieBanner } from '@/components/privacy/cookie-banner'
import { cookies, headers } from 'next/headers'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import { ThemeProvider } from 'next-themes'
import { Geist_Mono, Manrope } from 'next/font/google'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { ScrollbarReveal } from '@/components/layout/scrollbar-reveal'
import { Toaster } from '@/components/ui/sonner'
import { NavigationProvider } from '@/hooks/use-navigation'

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' })
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  preload: false,
})

export const metadata: Metadata = {
  title: 'SpaceFlow | Gerenciamento de espaços',
  description: 'Gerenciamento de espaços',
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value)
  const { analyticsId } = env

  return (
    <html
      lang="pt-br"
      className={`${manrope.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased min-h-full">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          nonce={nonce}
          enableSystem={false}
        >
          <CookieConsentProvider
            initialChoice={consent}
            isNeeded={Boolean(analyticsId)}
          >
            <NuqsAdapter>
              <NavigationProvider>{children}</NavigationProvider>
            </NuqsAdapter>
            <CookieBanner />
            {analyticsId && <GoogleAnalytics measurementId={analyticsId} />}
          </CookieConsentProvider>
          <ScrollbarReveal />
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
