import {
  CalendarCheck2,
  CalendarPlus,
  CalendarX2,
  ClipboardList,
  LogIn,
  type LucideIcon,
  PartyPopper,
  RotateCcw,
  ShieldCheck,
  UserX,
} from 'lucide-react'
import type { EmailTrigger } from '@/constants/email-triggers.constants'

export const TRIGGER_ICONS: Record<EmailTrigger, LucideIcon> = {
  'reservation.created': CalendarPlus,
  'reservation.confirmed': CalendarCheck2,
  'reservation.denied': CalendarX2,
  'reservation.reopened': RotateCcw,
  'reservation.review_requested': ClipboardList,
  'user.first_login': PartyPopper,
  'user.login': LogIn,
  'user.access_changed': ShieldCheck,
  'user.deleted': UserX,
}
