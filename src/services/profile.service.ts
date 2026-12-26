import { deleteAccountAction } from '@/actions/profile/delete-account.action'
import { callAction } from './call-action'

export const PERSONAL_DATA_URL = '/api/perfil/dados'

export const deleteAccount = () => callAction(deleteAccountAction())
