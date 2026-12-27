import { getErrorMessage } from '@/utils/errors'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { fetchDeliveries, resendDelivery } from '@/services/admin.service'
import type { WebhookDelivery } from '@/types/webhook.types'

export function useDeliveries(webhookId: string) {
  const [deliveries, setDeliveries] = useState<WebhookDelivery[] | null>(null)
  const [resendingId, setResendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setDeliveries(await fetchDeliveries(webhookId))
    } catch (error) {
      toast.error(getErrorMessage(error))
      setDeliveries((current) => current ?? [])
    }
  }, [webhookId])

  useEffect(() => {
    load()
  }, [load])

  async function resend(id: string) {
    setResendingId(id)
    try {
      const { error } = await resendDelivery(webhookId, id)
      if (error) toast.error(error)
      else toast.success('Enviado de novo')
      await load()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setResendingId(null)
    }
  }

  return { deliveries, resendingId, load, resend }
}
