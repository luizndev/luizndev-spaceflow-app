import type { getTrigger } from '@/constants/email-triggers.constants'
import { toUploadedPhoto } from '@/modules/forms/form-photos'
import { escapeHtml } from '@/utils/escape-html'
import { fillPlaceholders } from '@/utils/placeholders'
import type { EmailAnswer, EmailValues, VariableGroup } from './email-variables'

export const ANSWERS_TABLE = 'answersTable'
export const MAX_HTML_LENGTH = 200_000

const UPLOADED_ADDRESS = /(["'(])\/api\/fotos\/([a-z0-9]+)/g
const PORTAL_PHOTO = /(["'(])\/ambientes\/([\w-]+)\.jpg/g
const BLOCKED_TAGS = /<(script|iframe|object|embed)\b/gi
const HIDDEN =
  'display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0'
const CELL =
  'padding:9px 0;border-bottom:1px solid #e5e6e8;vertical-align:top;font-size:14px;line-height:1.5'

const toLines = (text: string) => escapeHtml(text).replace(/\r?\n/g, '<br />')

const renderAnswers = (answers: EmailAnswer[]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${answers
    .map(
      ({ label, value }) =>
        `<tr><td style="${CELL};width:42%;color:#62646a">${toLines(label)}</td><td style="${CELL};font-weight:600">${toLines(value)}</td></tr>`,
    )
    .join('')}</table>`

const toDocument = (html: string) =>
  /<html[\s>]/i.test(html)
    ? html
    : `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head><body>${html}</body></html>`

function addPreheader(html: string, preheader: string) {
  if (!preheader.trim()) return html
  const hidden = `<div style="${HIDDEN}">${escapeHtml(preheader)}</div>`
  return /<body[^>]*>/i.test(html)
    ? html.replace(/<body[^>]*>/i, (body) => body + hidden)
    : hidden + html
}

export const getHtmlPhotoIds = (html: string) => [
  ...new Set([...html.matchAll(UPLOADED_ADDRESS)].map(([, , id]) => id)),
]

export const findBlockedTags = (html: string) => [
  ...new Set(
    [...html.matchAll(BLOCKED_TAGS)].map(([, tag]) => tag.toLowerCase()),
  ),
]

interface HtmlEmail {
  html: string
  preheader: string
  values: EmailValues
  answers: EmailAnswer[]
  getImageUrl: (photo: string) => string
  appUrl?: string
}

export function fillEmailHtml({
  html,
  preheader,
  values,
  answers,
  getImageUrl,
  appUrl = '',
}: HtmlEmail) {
  const withImages = (
    appUrl ? html.replaceAll(`${appUrl}/api/fotos/`, '/api/fotos/') : html
  )
    .replace(
      UPLOADED_ADDRESS,
      (_, before: string, id: string) =>
        before + getImageUrl(toUploadedPhoto(id)),
    )
    .replace(
      PORTAL_PHOTO,
      (_, before: string, photo: string) => before + getImageUrl(photo),
    )
  return fillPlaceholders(
    addPreheader(toDocument(withImages), preheader),
    (key) =>
      key === ANSWERS_TABLE
        ? renderAnswers(answers)
        : toLines(values[key] ?? ''),
  )
}

export const withHtmlVariables = (
  groups: VariableGroup[],
  { hasReservation }: Pick<ReturnType<typeof getTrigger>, 'hasReservation'>,
): VariableGroup[] =>
  hasReservation
    ? [
        ...groups,
        {
          label: 'Só no HTML',
          variables: [{ key: ANSWERS_TABLE, label: 'Tabela com as respostas' }],
        },
      ]
    : groups

export const isHtmlVariable = (
  key: string,
  { hasReservation }: Pick<ReturnType<typeof getTrigger>, 'hasReservation'>,
) => hasReservation && key === ANSWERS_TABLE
