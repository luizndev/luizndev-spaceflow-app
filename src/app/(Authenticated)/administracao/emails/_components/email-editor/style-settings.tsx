import { SelectField } from '@/components/forms/form-field'
import { EMAIL_FONTS } from '@/constants/email-options.constants'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import type { EmailTheme } from '@/schemas/email-template.schema'
import { keysOf } from '@/utils/object'
import { ColorField } from './color-field'
import { RangeField } from './setting-fields'

const FONTS = [
  {
    label: 'Fontes que funcionam em todo e-mail',
    options: keysOf(EMAIL_FONTS).map((value) => ({
      value,
      label: EMAIL_FONTS[value].label,
    })),
  },
]
const COLORS = [
  { field: 'background', label: 'Fundo de fora' },
  { field: 'surface', label: 'Fundo do e-mail' },
  { field: 'textColor', label: 'Cor do texto' },
  { field: 'linkColor', label: 'Cor dos links' },
] as const satisfies { field: keyof EmailTheme; label: string }[]

export function StyleSettings({
  editor: { design, updateTheme },
}: {
  editor: EmailEditorState
}) {
  const { theme } = design
  return (
    <div className="flex flex-col gap-5">
      <SelectField
        id="fonte-do-email"
        label="Fonte do e-mail"
        groups={FONTS}
        value={theme.font}
        onChange={(font) => updateTheme({ font })}
      />
      {COLORS.map(({ field, label }) => (
        <ColorField
          key={field}
          label={label}
          value={theme[field]}
          onChange={(color) =>
            color && updateTheme({ [field]: color }, `theme.${field}`)
          }
        />
      ))}
      <RangeField
        label="Largura"
        min={480}
        max={720}
        step={10}
        value={theme.width}
        onChange={(width) => updateTheme({ width }, 'theme.width')}
      />
      <RangeField
        label="Cantos arredondados"
        max={40}
        value={theme.radius}
        onChange={(radius) => updateTheme({ radius }, 'theme.radius')}
      />
    </div>
  )
}
