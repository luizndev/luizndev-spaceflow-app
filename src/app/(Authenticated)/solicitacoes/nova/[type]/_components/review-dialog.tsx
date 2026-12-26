import type { DynamicFormState } from '@/hooks/use-dynamic-form'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { SmoothHeight } from '@/components/ui/smooth-height'
import { ReviewStep, type ReviewStepProps } from './review-step'
import { SuccessStep } from './success-step'

export interface ReviewDialogProps extends Omit<ReviewStepProps, 'form'> {
  form: DynamicFormState
}

export function ReviewDialog({ form, ...review }: ReviewDialogProps) {
  const { isLoading, isReviewing, sentToken, closeReview } = form

  return (
    <Dialog
      open={isReviewing}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isLoading) closeReview()
      }}
    >
      <DialogContent className="max-h-[92svh] overflow-y-auto overflow-x-hidden">
        <SmoothHeight step={sentToken ?? ''}>
          {sentToken ? (
            <SuccessStep token={sentToken} />
          ) : (
            <ReviewStep form={form} {...review} />
          )}
        </SmoothHeight>
      </DialogContent>
    </Dialog>
  )
}
