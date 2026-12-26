import {
  INVITE_KEYS,
  type InviteKey,
  type InviteValues,
} from '@/constants/invite.constants'
import { isKeyOf } from '@/utils/object'

const PLACEHOLDER = /\{\{\s*([^{}]*?)\s*\}\}/g

export const toPlaceholder = (key: InviteKey) => `{{${key}}}`

export const findUnknownKey = (text: string) =>
  [...text.matchAll(PLACEHOLDER)]
    .map(([, key]) => key)
    .find((key) => !isKeyOf(INVITE_KEYS, key))

export const fillTemplate = (text: string, values: InviteValues) =>
  text.replace(PLACEHOLDER, (placeholder, key: string) =>
    isKeyOf(values, key) ? values[key] : placeholder,
  )
