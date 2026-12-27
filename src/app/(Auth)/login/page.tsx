import Link from 'next/link'
import { LoginBanner } from './_components/login-banner'
import { MicrosoftLogo } from './_components/microsoft-logo'
import { Brand } from '@/components/layout/brand'
import { Footer } from '@/components/layout/footer'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { Button } from '@/components/ui/button'
import { LOGIN_ERRORS } from '@/constants/login-errors.constants'
import { isKeyOf } from '@/utils/object'
import { env } from '@/server/config/env'
import { container } from '@/server/container'

const LIST_FORMAT = new Intl.ListFormat('pt-BR', { type: 'disjunction' })

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ error: errorCode }, forms] = await Promise.all([
    searchParams,
    container.forms.listActive(),
  ])
  const domains = LIST_FORMAT.format(
    env.loginDomains.map((domain) => `@${domain}`),
  )
  const error =
    errorCode && isKeyOf(LOGIN_ERRORS, errorCode)
      ? LOGIN_ERRORS[errorCode].replace('{domains}', domains)
      : null

  return (
    <div className="flex min-h-svh flex-col gap-3 p-3">
      <main className="grid flex-1 grid-rows-[auto_1fr] gap-3 lg:grid-cols-2 lg:grid-rows-1">
        <LoginBanner formNames={forms.map(({ name }) => name)} />

        <div className="flex flex-col rounded-xl border bg-background p-6 md:p-8">
          <div className="flex items-center justify-between">
            <ThemeToggle />
            <Brand />
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-sm">
              <h1 className="text-4xl leading-[1.08] tracking-[-0.035em]">
                Iniciar sessão
              </h1>
              <p className="mt-3 text-[0.9375rem] text-muted-foreground">
                Entre com a conta da sua organização
              </p>

              {error && (
                <p
                  role="alert"
                  className="mt-4 text-sm font-medium text-destructive"
                >
                  {error}
                </p>
              )}

              <Button asChild className="mt-6 h-12 w-full text-base">
                <a href="/api/auth/microsoft">
                  <MicrosoftLogo /> Entrar com a Microsoft
                </a>
              </Button>
              <p className="mt-4 text-sm text-muted-foreground">
                Usamos seu nome, e-mail, cargo e foto para identificar seus
                pedidos. Veja a{' '}
                <Link
                  href="/privacidade"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  política de privacidade
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
