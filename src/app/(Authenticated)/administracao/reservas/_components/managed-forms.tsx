export function ManagedForms({
  forms,
}: {
  forms: { id: string; name: string }[]
}) {
  if (forms.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span id="formularios-que-cuida" className="text-muted-foreground">
        Você cuida de
      </span>
      <ul
        aria-labelledby="formularios-que-cuida"
        className="flex flex-wrap gap-2"
      >
        {forms.map(({ id, name }) => (
          <li
            key={id}
            className="rounded-full border bg-card px-3 py-1 font-medium"
          >
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
