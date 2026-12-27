import {
  BookOpen,
  CalendarRange,
  GraduationCap,
  Laptop,
  Layers,
  type LucideIcon,
  MapPin,
  MessageSquareText,
  MonitorCog,
  NotebookPen,
  UsersRound,
} from 'lucide-react'

const ICONS: [words: RegExp, Icon: LucideIcon][] = [
  [/participante|aluno|pessoa/, UsersRound],
  [/modalidade/, MapPin],
  [/semestre|periodo/, CalendarRange],
  [/disciplina/, BookOpen],
  [/curso/, GraduationCap],
  [/software|programa/, MonitorCog],
  [/item|equipamento|material/, Laptop],
  [/tema|titulo|assunto/, NotebookPen],
  [/observa|descri|motivo/, MessageSquareText],
]

const withoutAccents = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export const getAnswerIcon = (label: string): LucideIcon =>
  ICONS.find(([words]) => words.test(withoutAccents(label)))?.[1] ?? Layers
