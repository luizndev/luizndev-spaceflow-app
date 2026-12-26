const BLADE =
  'M111 201 190 94Q215 62 251 62C325 62 390 104 432 175L387 200C356 152 316 130 270 128L217 216Q205 237 185 231Z'

const BLADES = [
  { rotation: 120, opacity: 0.6 },
  { rotation: 240, opacity: 0.4 },
  { rotation: 0, opacity: 1 },
]

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {BLADES.map(({ rotation, opacity }) => (
        <path
          key={rotation}
          d={BLADE}
          transform={`rotate(${rotation} 256 256)`}
          opacity={opacity}
        />
      ))}
    </svg>
  )
}
