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
const HAS_PLACEHOLDER: FieldType[] = ['texto', 'paragrafo', 'numero', 'selecao']
const WIDTHS = toSelectGroups<NonNullable<FormField['largura']>>('Largura', [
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

const getRoles = (tipo: FieldType) =>
  entriesOf(FIELD_ROLES).filter(([role]) =>
    role === 'periodo'
      ? tipo !== 'caixas'
      : !TIME_ROLES.includes(role) || tipo === 'horario',
  )

function getConditionGroups(previousFields: FormField[]) {
  const sources = previousFields.filter(({ tipo }) =>
    HAS_OPTIONS.includes(tipo),
  )
  return [
    ...toSelectGroups('Quando mostrar', [[NONE, 'Sempre']]),
    ...sources.map((source) => ({
      label: `Quando ${source.rotulo || 'a pergunta sem título'} for`,
      options: getOptions(source)
        .filter(({ valor }) => valor)
        .map(({ valor, rotulo }) => ({
          value: JSON.stringify([source.id, valor]),
          label: rotulo,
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
        value={String(field.maximo ?? DEFAULT_SCALE)}
        onChange={(maximo) => onChange({ maximo: Number(maximo) })}
      />
      {field.tipo === 'escala' && (
        <>
          <InputField
            id="rotulo-minimo"
            label="Texto do 1"
            placeholder="Opcional"
            value={field.rotuloMinimo ?? ''}
            onChange={({ target }) =>
              onChange({ rotuloMinimo: target.value || undefined })
            }
          />
          <InputField
            id="rotulo-maximo"
            label={`Texto do ${field.maximo ?? DEFAULT_SCALE}`}
            placeholder="Opcional"
            value={field.rotuloMaximo ?? ''}
            onChange={({ target }) =>
              onChange({ rotuloMaximo: target.value || undefined })
            }
          />
        </>
      )}
    </div>
  )
}

export const hasScale = ({ tipo }: FormField) => HAS_SCALE.includes(tipo)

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
    if (value === NONE) return onChange({ mostrarQuando: undefined })
    const [campo, valor] = JSON.parse(value)
    return onChange({ mostrarQuando: { campo, valor } })
  }

  return (
    <div className="grid gap-4 rounded-lg bg-muted/50 p-4 sm:grid-cols-2">
      {HAS_PLACEHOLDER.includes(field.tipo) && (
        <InputField
          id="placeholder"
          label="Texto de exemplo"
          help="Aparece apagado dentro do campo, antes de a pessoa responder."
          value={field.placeholder ?? ''}
          onChange={({ target }) => onChange({ placeholder: target.value })}
        />
      )}
      {field.tipo === 'numero' && (
        <InputField
          id="maximo"
          label="Valor máximo"
          type="number"
          placeholder="Sem limite"
          value={field.maximo ?? ''}
          onChange={({ target }) =>
            onChange({ maximo: toNumber(target.value) })
          }
        />
      )}
      <SelectField
        id="largura"
        label="Largura"
        value={field.largura ?? 'metade'}
        groups={WIDTHS}
        onChange={(largura) => onChange({ largura })}
      />
      {!isFixed && (
        <SelectField
          id="quando"
          label="Quando mostrar"
          help="Mostra a pergunta só para quem escolher certa opção em uma pergunta anterior."
          value={
            field.mostrarQuando
              ? JSON.stringify([
                  field.mostrarQuando.campo,
                  field.mostrarQuando.valor,
                ])
              : NONE
          }
          groups={getConditionGroups(previousFields)}
          onChange={changeCondition}
        />
      )}
      {!isFixed && field.tipo !== 'aviso' && (
        <SelectField
          id="papel"
          label="Onde a resposta aparece"
          help="Leva a resposta também para a agenda ou para a lista de pedidos."
          value={field.papel ?? NONE}
          groups={toSelectGroups('Onde aparece', [
            NO_ROLE,
            ...getRoles(field.tipo),
          ])}
          onChange={(papel) =>
            onChange({ papel: papel === NONE ? undefined : papel })
          }
        />
      )}
    </div>
  )
}
