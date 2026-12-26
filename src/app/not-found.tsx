import type { Metadata } from 'next'
import { Brand } from '@/components/layout/brand'
import { Footer } from '@/components/layout/footer'
import { NotFoundMessage } from '@/components/layout/not-found-message'
import { ThemeToggle } from '@/components/layout/theme-toggle'

export const metadata: Metadata = { title: 'Página não encontrada | SpaceFlow' }

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col gap-3 p-3">
      <main className="flex flex-1 flex-col rounded-xl border bg-background p-6 md:p-8">
        <div className="flex items-center justify-between">
          <Brand />
          <ThemeToggle />
        </div>
        <NotFoundMessage />
      </main>
      <Footer />
    </div>
  )
}
