import Image from 'next/image'

interface KpiProps {
  label: string
  value: string | number
  hint: string
  image: string
}

function Kpi({ label, value, hint, image }: KpiProps) {
  return (
    <div className="flex items-center justify-between gap-2 py-5 max-xl:odd:pr-4 max-xl:even:border-l max-xl:even:pl-4 max-xl:nth-[n+3]:border-t xl:px-6 xl:py-2 xl:first:pl-0 xl:last:pr-0 xl:not-first:border-l">
      <div className="min-w-0 self-stretch">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-4xl font-medium tracking-[-0.035em] tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>
      <Image
        src={`/kpis/${image}.webp`}
        alt=""
        width={96}
        height={96}
        priority
        className="size-14 shrink-0 sm:size-24"
      />
    </div>
  )
}

export function KpiStrip({ items }: { items: KpiProps[] }) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Kpi key={item.label} {...item} />
      ))}
    </div>
  )
}
