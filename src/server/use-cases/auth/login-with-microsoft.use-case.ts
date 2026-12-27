import type { AuditRepository } from '@/server/ports/audit.repository.port'
import type { NotifyByEmail } from '@/server/ports/email-notifier.port'
import type {
  IdentityProvider,
  LoginCallback,
  MicrosoftProfile,
} from '@/server/ports/identity-provider.port'
import type {
  UserData,
  UserProfile,
  UserRepository,
} from '@/server/ports/user.repository.port'
import { isInstitutionalAccount } from '@/modules/auth/institutional-account'
import { AppError, ConflictError } from '@/server/errors/app-error'

function toUserData(profile: MicrosoftProfile): UserProfile {
  return {
    name: profile.displayName || profile.userPrincipalName,
    email: (profile.mail || profile.userPrincipalName).toLowerCase(),
    givenName: profile.givenName ?? null,
    jobTitle: profile.jobTitle ?? null,
  }
}

interface Dependencies {
  microsoft: Pick<
    IdentityProvider,
    'exchangeCode' | 'fetchProfile' | 'fetchPhoto'
  >
  users: Pick<
    UserRepository,
    'findByEmail' | 'findByMicrosoftId' | 'create' | 'update'
  >
  audit: Pick<AuditRepository, 'record'>
  notifyByEmail: NotifyByEmail
  adminEmails: string[]
  loginDomains: string[]
}

export function createLoginWithMicrosoft({
  microsoft,
  users,
  audit,
  notifyByEmail,
  adminEmails,
  loginDomains,
}: Dependencies) {
  async function findAccount(microsoftId: string, email: string) {
    const linked = await users.findByMicrosoftId(microsoftId)
    if (linked) return linked

    const sameEmail = await users.findByEmail(email)
    if (sameEmail?.microsoftId)
      throw new ConflictError('E-mail ligado a outra conta Microsoft')
    return sameEmail
  }

  return async function loginWithMicrosoft(session: LoginCallback) {
    const { accessToken, tenantId, objectId } =
      await microsoft.exchangeCode(session)
    const [profile, photo] = await Promise.all([
      microsoft.fetchProfile(accessToken),
      microsoft.fetchPhoto(accessToken),
    ])

    if (!isInstitutionalAccount(profile.userPrincipalName, loginDomains)) {
      throw new AppError(403, 'Conta não institucional')
    }

    const microsoftId = `${tenantId}:${objectId}`
    const data: UserData = {
      ...toUserData(profile),
      microsoftId,
      photo,
      lastLoginAt: new Date(),
      ...(adminEmails.includes(profile.userPrincipalName.toLowerCase()) && {
        role: 'ADMIN',
      }),
    }
    const account = await findAccount(microsoftId, data.email)
    const user = account
      ? await users.update(account.id, data)
      : await users.create(data)
    await audit.record({
      actor: user,
      action: 'LOGIN',
      target: user.name,
      data: { jobTitle: user.jobTitle ?? null, firstAccess: !account },
    })
    notifyByEmail({
      trigger: account ? 'user.login' : 'user.first_login',
      to: user,
    })
    return user
  }
}
