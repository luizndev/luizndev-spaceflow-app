import type { FieldType } from '@/constants/form-options.constants'
import type { ComponentType } from 'react'
import {
  Calendar,
  Clock,
  CloudUpload,
  type LucideIcon,
  Star,
  SunMoon,
} from 'lucide-react'
import Image from 'next/image'
import {
  type FormDefinition,
  type FormField,
} from '@/schemas/form-definition.schema'
import { getFields, getOptions } from '@/modules/forms/form-fields'
import { getScaleSize } from '@/modules/forms/form-answers'
import { getPhotoUrl } from '@/modules/forms/form-photos'
import { cn } from '@/utils/cn'
import { OptionMarker } from './option-marker'

const VISIBLE_OPTIONS = 5
const LINE = 'flex items-center justify-between border-b border-dashed pb-1.5'

interface LineProps {
  text: string
  Icon?: LucideIcon
  className?: string
}

interface FieldProps {
  field: FormField
}

const Line = ({ text, Icon, className }: LineProps) => (
  <p className={cn(LINE, className)}>
    {text}
    {Icon && <Icon aria-hidden="true" className="size-4" />}
  </p>
)

function Options({ field }: FieldProps) {
  const options = getOptions(field)
  const hidden = options.length - VISIBLE_OPTIONS

  return (
    <ul className="flex flex-col gap-2.5">
      {options
        .slice(0, VISIBLE_OPTIONS)
        .map(({ valor, rotulo, imagem }, index) => (
          <li
            key={index}
            className="flex items-center gap-3 text-foreground/80"
          >
            <OptionMarker type={field.tipo} position={index + 1} />
            {field.tipo === 'laboratorio' && (
              <span className="relative h-7 w-10 shrink-0 overflow-hidden rounded">
                <Image
                  fill
                  sizes="40px"
                  src={getPhotoUrl(imagem)}
                  alt=""
                  className="object-cover"
                />
              </span>
            )}
            <span className="min-w-0 truncate">
              {rotulo || valor || 'Opção sem nome'}
            </span>
          </li>
        ))}
      {hidden > 0 && (
        <li className="pl-7.5 text-xs">
          {hidden === 1 ? '+ 1 opção' : `+ ${hidden} opções`}
        </li>
      )}
    </ul>
  )
}

const getSteps = (field: FormField) =>
  Array.from({ length: getScaleSize(field) }, (_, index) => index + 1)

const Scale = ({ field }: FieldProps) => (
  <p className="flex flex-wrap items-center gap-2">
    {field.rotuloMinimo}
    {getSteps(field).map((step) => (
      <span
        key={step}
        className="flex size-7 items-center justify-center rounded-full border text-xs tabular-nums"
      >
        {step}
      </span>
    ))}
    {field.rotuloMaximo}
  </p>
)

const Stars = ({ field }: FieldProps) => (
  <p className="flex flex-wrap gap-1.5">
    {getSteps(field).map((step) => (
      <Star key={step} aria-hidden="true" className="size-5" />
    ))}
  </p>
)

const PREVIEWS: Partial<Record<FieldType, ComponentType<FieldProps>>> = {
  texto: ({ field }) => (
    <Line
      text={field.placeholder || 'Texto de resposta curta'}
      className="sm:w-1/2"
    />
  ),
  paragrafo: ({ field }) => (
    <Line text={field.placeholder || 'Texto de resposta longa'} />
  ),
  numero: ({ field }) => (
    <Line text={field.placeholder || 'Número'} className="sm:w-1/3" />
  ),
  escolha: Options,
  caixas: Options,
  selecao: Options,
  laboratorio: Options,
  arquivo: () => (
    <Line
      text="Arraste ou clique para enviar"
      Icon={CloudUpload}
      className="sm:w-1/2"
    />
  ),
  escala: Scale,
  classificacao: Stars,
  dia: () => <Line text="Dia, mês, ano" Icon={Calendar} className="sm:w-1/3" />,
  horario: () => <Line text="Horário" Icon={Clock} className="sm:w-1/3" />,
  data: () => (
    <Line text="Dia, mês, ano" Icon={Calendar} className="sm:w-1/3" />
  ),
  turno: () => (
    <Line
      text="Turnos ativos em Configurações"
      Icon={SunMoon}
      className="sm:w-1/2"
    />
  ),
}

export function FieldAnswerPreview({ field }: FieldProps) {
  const Preview = PREVIEWS[field.tipo]
  return Preview ? (
    <div className="text-sm text-muted-foreground">
      <Preview field={field} />
    </div>
  ) : null
}

export function getConditionText(
  { mostrarQuando }: FormField,
  definicao: FormDefinition,
) {
  if (!mostrarQuando) return null
  const source = getFields(definicao).find(
    ({ id }) => id === mostrarQuando.campo,
  )
  const option =
    source &&
    getOptions(source).find(({ valor }) => valor === mostrarQuando.valor)
  return option
    ? `Aparece quando ${source.rotulo || 'a pergunta'} = ${option.rotulo}`
    : 'Aparece com uma condição que não existe mais'
}

interface FieldPreviewProps extends FieldProps {
  condition: string | null
}

export function FieldPreview({ field, condition }: FieldPreviewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p
          className={cn(
            'whitespace-pre-line break-words pr-8',
            field.tipo === 'aviso'
              ? 'text-sm leading-relaxed text-muted-foreground'
              : 'font-medium',
          )}
        >
          {field.rotulo || (
            <span className="font-normal text-muted-foreground">
              Pergunta sem título
            </span>
          )}
          {field.obrigatorio && <span className="text-destructive"> *</span>}
        </p>
        {condition && (
          <p className="mt-1 text-xs text-muted-foreground">{condition}</p>
        )}
      </div>
      <FieldAnswerPreview field={field} />
    </div>
  )
}
