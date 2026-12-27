const MIN_SECRET_LENGTH = 32
const MIN_AUDIT_RETENTION_IN_DAYS = 180
const DEFAULT_AUDIT_RETENTION_IN_DAYS = 365
const ANALYTICS_ID = /^G-[A-Z0-9]+$/

function required(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`Defina ${name} no arquivo .env`)
  return value
}

const SHARED_TENANTS = ['organizations', 'common', 'consumers']

function readList(name: string) {
  return (process.env[name] ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export const env = {
  get databaseUrl() {
    return required('DATABASE_URL')
  },
  get sessionSecret() {
    const secret = required('SESSION_SECRET')
    if (secret.length < MIN_SECRET_LENGTH) {
      throw new Error(
        `SESSION_SECRET precisa de pelo menos ${MIN_SECRET_LENGTH} caracteres`,
      )
    }
    return secret
  },
  get appUrl() {
    return (
      process.env.APP_URL ||
      (this.isProduction ? required('APP_URL') : 'http://localhost:3000')
    )
  },
  get microsoft() {
    const clientId = process.env.MICROSOFT_CLIENT_ID ?? ''
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET ?? ''
    const hasDomains = this.loginDomains.length > 0
    return {
      clientId,
      clientSecret,
      isConfigured: Boolean(clientId && clientSecret && hasDomains),
      tenant: process.env.MICROSOFT_TENANT_ID || 'organizations',
      loginUrl:
        process.env.MICROSOFT_LOGIN_URL || 'https://login.microsoftonline.com',
      graphUrl:
        process.env.MICROSOFT_GRAPH_URL || 'https://graph.microsoft.com',
    }
  },
  get loginDomains() {
    return readList('LOGIN_DOMAINS').map((domain) =>
      domain.replace(/^@/, '').toLowerCase(),
    )
  },
  get calendar() {
    const { clientId, clientSecret, tenant } = this.microsoft
    const organizerEmail = process.env.CALENDAR_ORGANIZER_EMAIL || ''
    const needed = {
      MICROSOFT_CLIENT_ID: clientId,
      MICROSOFT_CLIENT_SECRET: clientSecret,
      MICROSOFT_TENANT_ID: !SHARED_TENANTS.includes(tenant),
      CALENDAR_ORGANIZER_EMAIL: organizerEmail,
    }
    const missing = Object.entries(needed)
      .filter(([, value]) => !value)
      .map(([name]) => name)
    return { organizerEmail, missing, isConfigured: missing.length === 0 }
  },
  get email() {
    return {
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.EMAIL_FROM || 'SpaceFlow <onboarding@resend.dev>',
    }
  },
  get reservationCopyEmails() {
    return readList('RESERVATION_COPY_EMAILS')
  },
  get adminEmails() {
    return readList('ADMIN_EMAILS').map((address) => address.toLowerCase())
  },
  get redisUrl() {
    return process.env.REDIS_URL || null
  },
  get allowPrivateWebhooks() {
    return (
      !this.isProduction || process.env.WEBHOOK_ALLOW_PRIVATE_NETWORK === 'true'
    )
  },
  get analyticsId() {
    const id = process.env.GOOGLE_ANALYTICS_ID || null
    if (id && !ANALYTICS_ID.test(id))
      throw new Error('GOOGLE_ANALYTICS_ID deve ter o formato G-XXXXXXXXXX')
    return id
  },
  get privacy() {
    return {
      controllerName: process.env.PRIVACY_CONTROLLER_NAME || null,
      officerName: process.env.PRIVACY_OFFICER_NAME || null,
      contactEmail: process.env.PRIVACY_CONTACT_EMAIL || null,
      auditRetentionInDays: Math.max(
        MIN_AUDIT_RETENTION_IN_DAYS,
        Number(process.env.AUDIT_RETENTION_DAYS) ||
          DEFAULT_AUDIT_RETENTION_IN_DAYS,
      ),
    }
  },
  get isProduction() {
    return process.env.NODE_ENV === 'production'
  },
}
