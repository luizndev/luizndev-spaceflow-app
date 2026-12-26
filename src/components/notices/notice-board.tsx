import type { Notice } from '@/domain/notices/notice.types'
import { Megaphone } from 'lucide-react'
import { BrandMark } from '@/components/layout/brand-mark'
import {
  NOTICE_CATEGORIES,
  type NoticeCategory,
} from '@/domain/notices/notice.schema'
import { formatDayAndMonth } from '@/lib/format'
import { cn } from '@/lib/utils'

const DOTS: Record<NoticeCategory, string> = {
  AVISO: 'bg-primary',
  EVENTO: 'bg-form-azul',
  MANUTENCAO: 'bg-form-ambar',
}

const formatDate = (isoDate: string) => {
  const { day, month } = formatDayAndMonth(isoDate)
  return `${day} ${month}`
}

function FeaturedNotice({ notice }: { notice: Notice }) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground xl:row-span-2">
      <BrandMark className="absolute -right-24 -bottom-28 size-88 opacity-20" />
      <div className="relative flex gap-2 text-xs font-semibold">
        <span className="rounded-full bg-primary-foreground px-2.5 py-1 text-primary">
          {NOTICE_CATEGORIES[notice.category]}
        </span>
        {notice.isUrgent && (
          <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1">
            Urgente
          </span>
        )}
      </div>
      <h3 className="relative mt-5 text-2xl leading-tight tracking-[-0.03em] text-balance">
        {notice.title}
      </h3>
      <p className="relative mt-3 text-[0.9375rem] leading-relaxed text-primary-foreground/80">
        {notice.description}
      </p>
      <p className="relative mt-auto flex items-center gap-2 pt-8 text-sm text-primary-foreground/80">
        <Megaphone className="size-4" /> {formatDate(notice.publicadoEm)} ·{' '}
        {notice.author}
      </p>
    </article>
  )
}

function NoticeCard({ notice }: { notice: Notice }) {
  return (
    <article className="flex flex-col rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className={cn('size-2 rounded-full', DOTS[notice.category])} />
        {NOTICE_CATEGORIES[notice.category]}
        <time dateTime={notice.publicadoEm} className="ml-auto tabular-nums">
          {formatDate(notice.publicadoEm)}
        </time>
      </div>
      <h3 className="mt-3 font-semibold tracking-[-0.01em]">{notice.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {notice.description}
      </p>
      <p className="mt-auto pt-4 text-xs text-muted-foreground">
        {notice.author}
      </p>
    </article>
  )
}

export function NoticeBoard({ notices }: { notices: Notice[] }) {
  const [featured, ...others] = notices

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {featured && <FeaturedNotice notice={featured} />}
      {others.map((notice) => (
        <NoticeCard key={notice.id} notice={notice} />
      ))}
    </div>
  )
}
