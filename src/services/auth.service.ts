import { logoutAction } from '@/actions/auth/logout.action'
import { callAction } from './call-action'

export const logout = () => callAction(logoutAction())
