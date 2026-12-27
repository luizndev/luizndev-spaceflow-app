import { partial } from '../../support/partial'
import type { StoredFile } from '@/server/ports/stored-file.port'
import type {
  IdentityProvider,
  MicrosoftProfile,
} from '@/server/ports/identity-provider.port'
import { createLoginWithMicrosoft } from '@/server/use-cases/auth/login-with-microsoft.use-case'
import {
  createFakeAudit,
  createFakeNotifier,
  createFakeUsers,
} from '../../support/fakes'

const profile = (
  changes: Partial<MicrosoftProfile> = {},
): MicrosoftProfile => ({
  userPrincipalName: 'ana@empresa.com.br',
  mail: 'Ana.Souza@empresa.com.br',
  displayName: 'Ana Souza',
  givenName: 'Ana',
  jobTitle: 'Docente',
  ...changes,
})
const photo = { content: new Uint8Array([1, 2]), contentType: 'image/jpeg' }
const identity = { tenantId: 't1', objectId: 'o1' }
const session = { code: 'c', codeVerifier: 'v', nonce: 'n' }

interface Setup {
  users?: Parameters<typeof createFakeUsers>[0]
  me?: MicrosoftProfile
  picture?: StoredFile | null
}

function setup({ users = [], me = profile(), picture = photo }: Setup = {}) {
  const repository = createFakeUsers(users)
  const microsoft = partial<IdentityProvider>({
    exchangeCode: async () => ({ accessToken: 'at', ...identity }),
    fetchProfile: async () => me,
    fetchPhoto: async () => picture,
  })
  const audit = createFakeAudit()
  const { events, notifyByEmail } = createFakeNotifier()
  const login = createLoginWithMicrosoft({
    microsoft,
    users: repository,
    audit,
    notifyByEmail,
    adminEmails: ['chefe@empresa.com.br'],
    loginDomains: ['empresa.com.br'],
  })
  return { repository, audit, events, login }
}

it('cria a conta com nome, e-mail, foto e dados do perfil', async () => {
  const { repository, login } = setup()
  await login(session)
  expect(repository.users).toEqual([
    expect.objectContaining({
      microsoftId: 't1:o1',
      name: 'Ana Souza',
      email: 'ana.souza@empresa.com.br',
      jobTitle: 'Docente',
      photo,
    }),
  ])
})

it('dá as boas-vindas no primeiro acesso e avisa dos próximos', async () => {
  const { events, login } = setup()
  await login(session)
  await login(session)
  expect(events.map(({ trigger }) => trigger)).toEqual([
    'user.first_login',
    'user.login',
  ])
  expect(events[0].to).toMatchObject({ email: 'ana.souza@empresa.com.br' })
})

it('atualiza os dados a cada login sem duplicar a conta', async () => {
  const { repository, login } = setup({
    users: [
      {
        id: 'ana',
        microsoftId: 't1:o1',
        name: 'Antigo',
        email: 'antigo@empresa.com.br',
        role: 'ADMIN',
      },
    ],
  })
  await login(session)
  expect(repository.users).toHaveLength(1)
  expect(repository.users[0]).toMatchObject({
    id: 'ana',
    name: 'Ana Souza',
    role: 'ADMIN',
  })
})

it('vincula a conta criada antes, quando havia senha, pelo e-mail', async () => {
  const { repository, login } = setup({
    users: [
      {
        id: 'ana',
        microsoftId: null,
        name: 'Ana',
        email: 'ana.souza@empresa.com.br',
      },
    ],
  })
  await expect(login(session)).resolves.toMatchObject({
    id: 'ana',
    microsoftId: 't1:o1',
  })
  expect(repository.users).toHaveLength(1)
})

it('não entrega a conta de outra identidade Microsoft com o mesmo e-mail', async () => {
  const { login } = setup({
    users: [
      {
        id: 'x',
        microsoftId: 't1:outro',
        name: 'X',
        email: 'ana.souza@empresa.com.br',
      },
    ],
  })
  await expect(login(session)).rejects.toMatchObject({ status: 409 })
})

it('recusa conta de fora, mesmo que ela declare um e-mail institucional', async () => {
  const { repository, login } = setup({
    me: profile({ userPrincipalName: 'ana@evil.com' }),
  })
  await expect(login(session)).rejects.toMatchObject({ status: 403 })
  expect(repository.users).toHaveLength(0)
})

it('funciona sem foto e sem e-mail no perfil', async () => {
  const { repository, login } = setup({
    me: profile({ mail: null }),
    picture: null,
  })
  await login(session)
  expect(repository.users[0]).toMatchObject({
    email: 'ana@empresa.com.br',
    photo: null,
  })
})

it('quem está em ADMIN_EMAILS entra como administrador, pela conta e não pelo e-mail declarado', async () => {
  const boss = setup({
    me: profile({ userPrincipalName: 'Chefe@empresa.com.br' }),
  })
  await expect(boss.login(session)).resolves.toMatchObject({ role: 'ADMIN' })
  expect(boss.audit.records).toEqual([
    expect.objectContaining({ action: 'LOGIN' }),
  ])

  const impostor = setup({ me: profile({ mail: 'chefe@empresa.com.br' }) })
  await expect(impostor.login(session)).resolves.toMatchObject({
    role: 'PROFESSOR',
  })
})
