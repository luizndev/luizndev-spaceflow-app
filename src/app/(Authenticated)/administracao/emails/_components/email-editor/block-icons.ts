import {
  Columns2,
  Heading,
  Image,
  Link,
  ListChecks,
  type LucideIcon,
  Minus,
  MousePointerClick,
  MoveVertical,
  Tag,
  Type,
} from 'lucide-react'
import type { BlockType } from '@/constants/email-options.constants'

export const BLOCK_ICONS: Record<BlockType, LucideIcon> = {
  heading: Heading,
  text: Type,
  button: MousePointerClick,
  image: Image,
  highlight: Tag,
  answers: ListChecks,
  columns: Columns2,
  links: Link,
  divider: Minus,
  spacer: MoveVertical,
}
