import Image from 'next/image'

export function LoginBanner({ formNames }: { formNames: string[] }) {
  return (
    <div className="relative flex min-h-72 flex-col justify-between gap-10 overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground md:p-10">
      <Image
        fill
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        src="/universidade.jpg"
        alt=""
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-primary from-25% via-primary/40 via-65% to-primary/70" />

      <p className="relative text-[0.9375rem] font-semibold">
        Gerenciamento de espaços
      </p>

      <div className="relative">
        <p className="max-w-lg text-3xl leading-[1.08] tracking-[-0.035em] text-balance lg:text-[3.25rem]">
          Espaços e itens, reservados num só lugar.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm font-medium lg:mt-8">
          {formNames.map((name) => (
            <li
              key={name}
              className="rounded-full bg-primary-foreground/15 px-3.5 py-1.5"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
