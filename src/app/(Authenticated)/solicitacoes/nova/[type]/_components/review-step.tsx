import type { Requester } from '@/types/reservation.types'
import type { DynamicFormState } from '@/hooks/use-dynamic-form'
import Image from 'next/image'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { SubmitButton } from '@/components/ui/submit-button'
import { cn } from '@/utils/cn'

export interface ReviewStepProps {
  user: Requester
  form: Pick<
    DynamicFormState,
    'values' | 'errors' | 'isLoading' | 'setValues' | 'handleSubmit'
  >
  termsText: string
  image: string
  summary: { label: string; value: string }[]
}

export function ReviewStep({
  user,
  form,
  termsText,
  image,
  summary,
}: ReviewStepProps) {
  const { values, errors, isLoading, setValues, handleSubmit } = form

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-col gap-4"
    >
      <DialogHeader>
        <DialogTitle>Resumo do pedido</DialogTitle>
        <DialogDescription>Confira os dados antes de enviar.</DialogDescription>
      </DialogHeader>
      <div className="relative h-40 overflow-hidden rounded-lg bg-muted">
        <Image fill sizes="512px" src={image} alt="" className="object-cover" />
      </div>
      <div className="text-sm">
        <p className="font-medium">{user.name}</p>
        <p className="break-words text-muted-foreground">{user.email}</p>
      </div>
      <dl className="divide-y border-y text-sm">
        {summary
          .filter(({ value }) => value)
          .map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-6 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 whitespace-pre-line break-words text-right font-medium">
                {value}
              </dd>
            </div>
          ))}
      </dl>
      <div className="flex items-start gap-2">
        <Checkbox
          id="terms"
          aria-invalid={Boolean(errors.terms)}
          checked={values.terms === true}
          onCheckedChange={(checked) => setValues({ terms: checked === true })}
        />
        <Label
          htmlFor="terms"
          className={cn(
            'block font-normal leading-snug',
            errors.terms && 'text-red-500',
          )}
        >
          {termsText}
        </Label>
      </div>
      <SubmitButton isLoading={isLoading} className="h-10 w-full">
        Enviar solicitação
      </SubmitButton>
    </form>
  )
}
