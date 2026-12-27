import { entriesOf } from '@/utils/object'
import { InputField, SelectField } from '@/components/forms/form-field'
import { type FormField } from '@/schemas/form-definition.schema'
import { getOptions } from '@/modules/forms/form-fields'
import {
  DEFAULT_SCALE,
  FIELD_ROLES,
  type FieldType,
  HAS_OPTIONS,
  HAS_SCALE,
  MAX_SCALE,
  TIME_ROLES,
} from '@/constants/form-options.constants'
import { toNumber, toSelectGroups } from './form-groups'

const NONE = 'nenhum'
const HAS_PLACEHOLDER: FieldType[] = [
  'texto',
  'paragrafo',
  'numero',
  'selecao',
  'multiselecao',
]
const WIDTHS = toSelectGroups<NonNullable<FormField['width']>>('Largura', [
  ['metade', 'Metade da linha'],
  ['inteira', 'Linha inteira'],
])
const SCALES = toSelectGroups(
  'Tamanho',
  Array.from(
    { length: MAX_SCALE - 1 },
    (_, index) => [String(index + 2), `1 a ${index + 2}`] as const,
  ),
)
const NO_ROLE = [NONE, 'Só nos detalhes do pedido'] as const

const getRoles = (type: FieldType) =>
  entriesOf(FIELD_ROLES).filter(
    ([role]) =>
      role !== 'periodo' && (!TIME_ROLES.includes(role) || type === 'horario'),
  )

function getConditionGroups(previousFields: FormField[]) {
  const sources = previousFields.filter(({ type }) =>
    HAS_OPTIONS.includes(type),
  )
  return [
    ...toSelectGroups('Quando mostrar', [[NONE, 'Sempre']]),
    ...sources.map((source) => ({
      label: `Quando ${source.label || 'a pergunta sem título'} for`,
      options: getOptions(source)
        .filter(({ value }) => value)
        .map(({ value, label }) => ({
          value: JSON.stringify([source.id, value]),
          label: label,
        })),
    })),
  ]
}

interface ScaleSettingsProps {
  field: FormField
  onChange: (changes: Partial<FormField>) => void
}

export function ScaleSettings({ field, onChange }: ScaleSettingsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <SelectField
        id="escala"
        label="Escala"
        groups={SCALES}
        value={String(field.max ?? DEFAULT_SCALE)}
        onChange={(max) => onChange({ max: Number(max) })}
      />
      {field.type === 'escala' && (
        <>
          <InputField
            id="rotulo-minimo"
            label="Texto do 1"
            placeholder="Opcional"
            value={field.minLabel ?? ''}
            onChange={({ target }) =>
              onChange({ minLabel: target.value || undefined })
            }
          />
          <InputField
            id="rotulo-maximo"
            label={`Texto do ${field.max ?? DEFAULT_SCALE}`}
            placeholder="Opcional"
            value={field.maxLabel ?? ''}
            onChange={({ target }) =>
              onChange({ maxLabel: target.value || undefined })
            }
          />
        </>
      )}
    </div>
  )
}

export const hasScale = ({ type }: FormField) => HAS_SCALE.includes(type)

interface FieldSettingsProps extends ScaleSettingsProps {
  isFixed: boolean
  previousFields: FormField[]
}

export function FieldSettings({
  field,
  isFixed,
  previousFields,
  onChange,
}: FieldSettingsProps) {
  function changeCondition(value: string) {
    if (value === NONE) return onChange({ showWhen: undefined })
    const [field, optionValue] = JSON.parse(value)
    return onChange({ showWhen: { field, value: optionValue } })
  }

  return (
    <div className="grid gap-4 rounded-lg bg-muted/50 p-4 sm:grid-cols-2">
      {HAS_PLACEHOLDER.includes(field.type) && (
        <InputField
          id="placeholder"
          label="Texto de exemplo"
          help="Aparece apagado dentro do campo, antes de a pessoa responder."
          value={field.placeholder ?? ''}
          onChange={({ target }) => onChange({ placeholder: target.value })}
        />
      )}
      {field.type === 'numero' && (
        <InputField
          id="maximo"
          label="Valor máximo"
          type="number"
          placeholder="Sem limite"
          value={field.max ?? ''}
          onChange={({ target }) => onChange({ max: toNumber(target.value) })}
        />
      )}
      <SelectField
        id="largura"
        label="Largura"
        value={field.width ?? 'metade'}
        groups={WIDTHS}
        onChange={(width) => onChange({ width })}
      />
      {!isFixed && (
        <SelectField
          id="quando"
          label="Quando mostrar"
          help="Mostra a pergunta só para quem escolher certa opção em uma pergunta anterior."
          value={
            field.showWhen
              ? JSON.stringify([field.showWhen.field, field.showWhen.value])
              : NONE
          }
          groups={getConditionGroups(previousFields)}
          onChange={changeCondition}
        />
      )}
      {!isFixed && field.type !== 'aviso' && (
        <SelectField
          id="papel"
          label="Onde a resposta aparece"
          help="Leva a resposta também para a agenda ou para a lista de pedidos."
          value={field.role ?? NONE}
          groups={toSelectGroups('Onde aparece', [
            NO_ROLE,
            ...getRoles(field.type),
          ])}
          onChange={(role) =>
            onChange({ role: role === NONE ? undefined : role })
          }
        />
      )}
    </div>
  )
}
