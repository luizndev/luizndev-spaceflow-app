import { sendJson } from './http-client'

export const PERSONAL_DATA_URL = '/api/perfil/dados'

export const deleteAccount = () => sendJson('DELETE', '/api/perfil')
