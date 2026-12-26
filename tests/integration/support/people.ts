import { randomUUID } from 'node:crypto'
import type { Role } from '@/domain/auth/permissions'
import type { SessionUser } from '@/domain/auth/user.types'
import { container } from '@/server/container'

export async function createPerson(
  name = 'Ana',
  role: Role = 'PROFESSOR',
  formIds: string[] = [],
): Promise<SessionUser> {
  const id = randomUUID()
  const user = await container.users.create({
    name: `${name} ${id.slice(0, 8)}`,
    email: `${id}@kroton.com.br`,
    givenName: name,
    jobTitle: 'Docente',
    microsoftId: id,
    lastLoginAt: new Date(),
    photo: { content: new Uint8Array([1, 2, 3]), contentType: 'image/png' },
  })
  await container.users.setAccess(user.id, { role, formIds })
  return { ...user, role, formIds, photoUrl: null }
}
