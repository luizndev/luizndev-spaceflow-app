import {
  INVITE_KEYS,
  type InviteKey,
  type InviteValues,
} from '@/constants/invite.constants'
import { isKeyOf } from '@/utils/object'
import * as placeholders from '@/utils/placeholders'

export const toPlaceholder = (key: InviteKey) => placeholders.toPlaceholder(key)

export const findUnknownKey = (text: string) =>
  placeholders.findPlaceholders(text).find((key) => !isKeyOf(INVITE_KEYS, key))

export const fillTemplate = (text: string, values: InviteValues) =>
  placeholders.fillPlaceholders(text, (key) =>
    isKeyOf(values, key) ? values[key] : undefined,
  )
