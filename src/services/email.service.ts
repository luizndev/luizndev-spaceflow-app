import { deleteEmailTemplateAction } from '@/actions/emails/delete-email-template.action'
import { duplicateEmailTemplateAction } from '@/actions/emails/duplicate-email-template.action'
import { exportEmailHtmlAction } from '@/actions/emails/export-email-html.action'
import { previewEmailTemplateAction } from '@/actions/emails/preview-email-template.action'
import { saveEmailTemplateAction } from '@/actions/emails/save-email-template.action'
import { sendTestEmailAction } from '@/actions/emails/send-test-email.action'
import { setEmailTemplateActiveAction } from '@/actions/emails/set-email-template-active.action'
import type { EmailTemplate } from '@/schemas/email-template.schema'
import { callAction } from './call-action'

export const saveEmailTemplate = (id: string | null, template: EmailTemplate) =>
  callAction(saveEmailTemplateAction(id, template))
export const setEmailTemplateActive = (id: string, isActive: boolean) =>
  callAction(setEmailTemplateActiveAction(id, isActive))
export const duplicateEmailTemplate = (id: string) =>
  callAction(duplicateEmailTemplateAction(id))
export const deleteEmailTemplate = (id: string) =>
  callAction(deleteEmailTemplateAction(id))
export const previewEmailTemplate = (template: EmailTemplate) =>
  callAction(previewEmailTemplateAction(template))
export const exportEmailHtml = (template: EmailTemplate) =>
  callAction(exportEmailHtmlAction(template))
export const sendTestEmail = (template: EmailTemplate) =>
  callAction(sendTestEmailAction(template))
