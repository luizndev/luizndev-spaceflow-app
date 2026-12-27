import { getErrorMessage } from '@/utils/errors'
import { useNavigation } from './use-navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export function useAdminAction() {
  const navigation = useNavigation()
  const [isLoading, setIsLoading] = useState(false)

  async function run(action: () => Promise<unknown>, successMessage: string) {
    setIsLoading(true)
    try {
      await action()
      toast.success(successMessage)
      navigation.refresh()
      return true
    } catch (error) {
      toast.error(getErrorMessage(error))
      return false
    } finally {
      setIsLoading(false)
    }
  }

  return { isLoading, run }
}

export type AdminAction = ReturnType<typeof useAdminAction>
