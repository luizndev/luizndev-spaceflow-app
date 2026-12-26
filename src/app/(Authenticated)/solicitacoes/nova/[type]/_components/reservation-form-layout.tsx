import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormTimeline } from './form-timeline'
import { ReviewDialog, type ReviewDialogProps } from './review-dialog'

interface ReservationFormLayoutProps extends ReviewDialogProps {
  children: ReactNode
}

export function ReservationFormLayout({
  user,
  form,
  termsText,
  image,
  summary,
  children,
}: ReservationFormLayoutProps) {
  return (
    <>
      <form
        noValidate
        onSubmit={form.openReview}
        className="flex min-w-0 flex-col gap-6"
      >
        <FormTimeline>{children}</FormTimeline>
        <Button
          type="submit"
          className="h-10 w-full cursor-pointer sm:w-40 sm:self-end"
        >
          Próximo <ArrowRight />
        </Button>
      </form>
      <ReviewDialog
        user={user}
        form={form}
        termsText={termsText}
        image={image}
        summary={summary}
      />
    </>
  )
}
