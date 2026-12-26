import { postJson } from './http-client'

export const logout = () => postJson('/api/auth/logout')
