import type { Mocked } from 'vitest'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'
import type {
  NoticeRecord,
  NoticeRepository,
} from '@/server/ports/notice.repository.port'
import type {
  AnnouncementFile,
  AnnouncementRecord,
  AnnouncementRepository,
} from '@/server/ports/announcement.repository.port'
import type { Announcement } from '@/types/notice.types'
import type { SessionUser } from '@/types/user.types'
import { partial } from '../../support/partial'
import { createAnnouncementUseCases } from '@/server/use-cases/admin/manage-announcements.use-case'
import { createFormUseCases } from '@/server/use-cases/admin/manage-forms.use-case'
import { createNoticeUseCases } from '@/server/use-cases/admin/manage-notices.use-case'
import { createPhotoUseCases } from '@/server/use-cases/admin/manage-photos.use-case'
import { createUserUseCases } from '@/server/use-cases/admin/manage-users.use-case'
import { createReadAnnouncements } from '@/server/use-cases/announcements/read-announcements.use-case'
import {
  createFakeAudit,
  createFakeForms,
  createFakeNotifier,
  createFakeTransaction,
  createFakeUsers,
} from '../../support/fakes'
import { getSeedForm } from '../../support/forms'

const admin = partial<SessionUser>({
  id: 'adm',
  name: 'Adm',
  email: 'adm@empresa.com.br',
  role: 'ADMIN',
})
let audit: ReturnType<typeof createFakeAudit>
const actions = () => audit.records.map(({ action }) => action)
beforeEach(() => {
  audit = createFakeAudit()
})

describe('usuários', () => {
  let users: ReturnType<typeof createFakeUsers>
  let notifier: ReturnType<typeof createFakeNotifier>
  let setUserAccess: ReturnType<typeof createUserUseCases>['setUserAccess']
  beforeEach(() => {
    users = createFakeUsers([
      { ...admin },
      { id: 'ana', name: 'Ana', role: 'PROFESSOR' },
    ])
    const transaction = createFakeTransaction({
      users,
      forms: createFakeForms(),
      audit,
    })
    notifier = createFakeNotifier()
    ;({ setUserAccess } = createUserUseCases({
      transaction,
      notifyByEmail: notifier.notifyByEmail,
    }))
  })

  it('torna editora só dos formulários escolhidos', async () => {
    await setUserAccess(
      'ana',
      { role: 'EDITOR', formIds: ['equipamento', 'equipamento'] },
      admin,
    )
    expect(users.users[1]).toMatchObject({
      role: 'EDITOR',
      formIds: ['equipamento'],
    })
    expect(audit.records[0]).toMatchObject({
      action: 'USUARIO_ALTERADO',
      target: 'Ana',
      details: 'Papel: Editor (equipamento)',
    })
    expect(notifier.events).toEqual([
      expect.objectContaining({
        trigger: 'user.access_changed',
        to: expect.objectContaining({ name: 'Ana', role: 'EDITOR' }),
        values: { managedForms: 'Itens', changedBy: 'Adm' },
      }),
    ])
  })

  it('quem deixa de ser editor perde os formulários', async () => {
    await setUserAccess(
      'ana',
      { role: 'PROFESSOR', formIds: ['equipamento'] },
      admin,
    )
    expect(users.users[1].formIds).toEqual([])
  })

  it.each([
    ['mudar o próprio papel', admin.id, { role: 'PROFESSOR' }, 400],
    ['papel inventado', 'ana', { role: 'DEUS' }, 400],
    ['formulário inventado', 'ana', { role: 'EDITOR', formIds: ['x'] }, 400],
    ['pessoa que não existe', 'zzz', { role: 'EDITOR' }, 404],
  ])('recusa %s', async (_, id, input, status) => {
    await expect(setUserAccess(id, input, admin)).rejects.toMatchObject({
      status,
    })
    expect(audit.records).toHaveLength(0)
  })
})

describe('formulários', () => {
  let forms: ReturnType<typeof createFakeForms>
  let useCases: ReturnType<typeof createFormUseCases>
  beforeEach(() => {
    forms = createFakeForms()
    useCases = createFormUseCases({
      transaction: createFakeTransaction({ forms, audit }),
    })
  })

  it('cria um formulário válido e recusa endereço repetido', async () => {
    const form = {
      ...getSeedForm('equipamento'),
      id: 'auditorio',
      name: 'Auditório',
    }
    await expect(useCases.createForm(form, admin)).resolves.toEqual({
      id: 'auditorio',
    })
    await expect(useCases.createForm(form, admin)).rejects.toMatchObject({
      status: 409,
    })
    expect(actions()).toEqual(['FORMULARIO_CRIADO'])
  })

  it('não troca o endereço e registra só o que mudou, sem se importar com a ordem das chaves', async () => {
    const form = getSeedForm('equipamento')
    const definition = Object.fromEntries(
      Object.entries(form.definition).reverse(),
    )
    await useCases.updateForm('equipamento', { ...form, definition }, admin)
    expect(audit.records).toHaveLength(0)
    await useCases.updateForm(
      'equipamento',
      { ...form, id: 'outro', name: 'Material' },
      admin,
    )
    expect(audit.records[0].details).toBe('Mudou: nome')
    expect(forms.items.map(({ id }) => id)).not.toContain('outro')
  })

  it('recusa definição quebrada', async () => {
    await expect(
      useCases.updateForm(
        'equipamento',
        { ...getSeedForm('equipamento'), definition: {} },
        admin,
      ),
    ).rejects.toMatchObject({ status: 400 })
  })
})

describe('mural', () => {
  const input = {
    category: 'AVISO',
    title: 'Feira',
    description: 'Texto',
    author: 'TI',
    isUrgent: false,
    isActive: true,
  }
  let saved: NoticeRecord
  let useCases: ReturnType<typeof createNoticeUseCases>
  beforeEach(() => {
    const notices = partial<NoticeRepository>({
      create: async (data) => (saved = data),
      update: async (_, data) => (saved = data),
      findById: async (id) =>
        id === 'n1'
          ? partial<NoticeRecord & { id: string }>({
              title: 'Feira',
              isActive: true,
              publishedAt: new Date('2026-03-01T12:00:00Z'),
            })
          : null,
      delete: async () => {},
      setBoardActive: async () => {},
    })
    useCases = createNoticeUseCases({
      transaction: createFakeTransaction({ notices, audit }),
    })
    vi.useFakeTimers({
      toFake: ['Date'],
      now: new Date('2026-03-02T15:00:00Z'),
    })
  })
  afterEach(() => vi.useRealTimers())

  it('publica agora ou agenda, e vence no fim do último dia, no horário do campus', async () => {
    await useCases.createNotice(
      { ...input, publishOn: '', expiresOn: '2026-03-05' },
      admin,
    )
    expect(saved.publishedAt.toISOString()).toBe('2026-03-02T15:00:00.000Z')
    expect(saved.expiresAt?.toISOString()).toBe('2026-03-06T02:59:59.000Z')
    await useCases.createNotice({ ...input, publishOn: '2026-03-09' }, admin)
    expect(saved.publishedAt.toISOString()).toBe('2026-03-09T03:00:00.000Z')
  })

  it('desativar mantém a data de publicação', async () => {
    await useCases.updateNotice(
      'n1',
      { ...input, isActive: false, publishOn: '2026-03-01' },
      admin,
    )
    expect(saved.publishedAt.toISOString()).toBe('2026-03-01T12:00:00.000Z')
    expect(audit.records[0]).toMatchObject({
      action: 'AVISO_ALTERADO',
      details: 'Desativado',
    })
  })

  it('recusa fim antes do começo e aviso que não existe', async () => {
    await expect(
      useCases.createNotice(
        { ...input, publishOn: '2026-03-09', expiresOn: '2026-03-08' },
        admin,
      ),
    ).rejects.toMatchObject({ fields: { expiresOn: expect.any(String) } })
    await expect(useCases.deleteNotice('x', admin)).rejects.toMatchObject({
      status: 404,
    })
    await useCases.deleteNotice('n1', admin)
    await useCases.setBoardActive({ isActive: false }, admin)
    expect(actions()).toEqual(['AVISO_EXCLUIDO', 'MURAL_ALTERADO'])
  })
})

describe('comunicados', () => {
  const input: Pick<
    Announcement,
    'title' | 'description' | 'audience' | 'startsOn' | 'endsOn' | 'isActive'
  > = {
    title: 'Novidade',
    description: 'Texto',
    audience: 'EDITORES',
    startsOn: '',
    endsOn: '',
    isActive: true,
  }
  const today = () => '2026-03-10'
  const png = new File(
    [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2])],
    'a.txt',
    { type: 'text/html' },
  )
  let announcements: Mocked<AnnouncementRepository>
  beforeEach(() => {
    announcements = partial<Mocked<AnnouncementRepository>>({
      create: vi.fn(),
      update: vi.fn(),
      clearViews: vi.fn(),
      findById: vi.fn<AnnouncementRepository['findById']>(async () =>
        partial<AnnouncementRecord>({ id: 'c1', ...input }),
      ),
      listAll: vi.fn<AnnouncementRepository['listAll']>(async () => []),
      markAsSeen: vi.fn(),
      findMedia: vi.fn(),
    })
  })
  const getUseCases = () =>
    createAnnouncementUseCases({
      transaction: createFakeTransaction({ announcements, audit }),
      today,
    })

  it('descobre o tipo da imagem pelo conteúdo', async () => {
    await getUseCases().createAnnouncement(input, png, admin)
    expect(announcements.create).toHaveBeenCalledWith(
      expect.objectContaining({
        media: { content: expect.any(Uint8Array), contentType: 'image/png' },
      }),
    )
  })

  it.each([
    [
      'SVG com script',
      new File(['<svg onload=alert(1)>'], 'a.png', { type: 'image/png' }),
    ],
    [
      'imagem grande demais',
      new File(
        [
          new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
          new Uint8Array(5 * 1024 * 1024),
        ],
        'a.png',
      ),
    ],
  ])('recusa %s', async (_, file) => {
    await expect(
      getUseCases().createAnnouncement(input, file, admin),
    ).rejects.toMatchObject({
      fields: { media: expect.any(String) },
    })
  })

  it('editar mantém a imagem, a não ser que peçam para tirar', async () => {
    await getUseCases().updateAnnouncement('c1', input, null, admin)
    expect(announcements.update.mock.lastCall?.[1].media).toBeUndefined()
    expect(announcements.clearViews).not.toHaveBeenCalled()
    await getUseCases().updateAnnouncement(
      'c1',
      { ...input, removeMedia: true, showAgain: true },
      null,
      admin,
    )
    expect(announcements.update.mock.lastCall?.[1].media).toBeNull()
    expect(announcements.clearViews).toHaveBeenCalledWith('c1')
  })

  it('período já ocupado pede uma decisão, e substituir encerra o outro', async () => {
    announcements.listAll.mockResolvedValue([
      partial<Announcement>({ id: 'c0', ...input, title: 'Antigo' }),
    ])
    const next = { ...input, startsOn: '2026-03-20' }
    await expect(
      getUseCases().createAnnouncement(next, null, admin),
    ).rejects.toMatchObject({
      fields: { onConflict: expect.stringContaining('Antigo') },
    })
    await getUseCases().createAnnouncement(
      { ...next, onConflict: 'MANTER' },
      null,
      admin,
    )
    expect(announcements.update).not.toHaveBeenCalled()
    await getUseCases().createAnnouncement(
      { ...next, onConflict: 'SUBSTITUIR' },
      null,
      admin,
    )
    expect(announcements.update).toHaveBeenCalledWith('c0', {
      endsOn: '2026-03-19',
    })
    expect(audit.records.at(-2)).toMatchObject({
      target: 'Antigo',
      details: 'Substituído por: Novidade',
    })
    expect(announcements.create.mock.lastCall?.[0]).not.toHaveProperty(
      'onConflict',
    )
  })

  it('fora do período, ninguém alcança pelo endereço', async () => {
    announcements.findMedia.mockResolvedValue(
      partial<AnnouncementFile>({
        announcement: { ...input, startsOn: '2026-03-11' },
      }),
    )
    const { getAnnouncementMedia } = createReadAnnouncements({
      announcements,
      today,
    })
    await expect(
      getAnnouncementMedia(
        'c1',
        partial<SessionUser>({ id: 'edu', role: 'EDITOR' }),
      ),
    ).rejects.toMatchObject({ status: 404 })
  })

  it('o professor não alcança o que é só dos editores', async () => {
    const { markAnnouncementAsSeen } = createReadAnnouncements({
      announcements,
      today,
    })
    await expect(
      markAnnouncementAsSeen(
        'c1',
        partial<SessionUser>({ id: 'ana', role: 'PROFESSOR' }),
      ),
    ).rejects.toMatchObject({ status: 404 })
    await markAnnouncementAsSeen(
      'c1',
      partial<SessionUser>({ id: 'edu', role: 'EDITOR' }),
    )
    expect(announcements.markAsSeen).toHaveBeenCalledWith('c1', 'edu')
  })
})

describe('fotos', () => {
  const photos = partial<PhotoRepository>({
    create: async () => ({ id: 'f1' }),
  })
  const { uploadPhoto } = createPhotoUseCases({
    photos,
    transaction: (work) => createFakeTransaction({ photos, audit })(work),
  })

  it('guarda a foto e registra quem enviou', async () => {
    const photo = new File([new Uint8Array([0xff, 0xd8, 0xff, 1])], 'sala.jpg')
    expect(await uploadPhoto(photo, admin)).toBe('enviada:f1')
    expect(audit.records).toEqual([
      expect.objectContaining({ action: 'FOTO_ENVIADA', target: 'sala.jpg' }),
    ])
  })

  it.each([
    ['PDF', new File(['%PDF-1.7'], 'a.png')],
    ['HTML', new File(['<html>'], 'a.png')],
    ['nada', null],
  ])('recusa %s', async (_, file) => {
    await expect(uploadPhoto(file, admin)).rejects.toMatchObject({
      fields: { foto: expect.any(String) },
    })
    expect(actions()).toEqual([])
  })
})
