import type { ReservationForm } from '@/schemas/form-definition.schema'
import { partial } from '../../support/partial'
import type { Repositories } from '@/server/ports/repositories.port'
import { createCache, noCache } from '@/server/cache/cache'
import {
  withCachedReads,
  withWriteTracking,
} from '@/server/cache/cached-repositories'

function createFakeRedis() {
  const data = new Map<string, string>()
  return {
    data,
    get: async (key: string) => data.get(key) ?? null,
    set: async (key: string, value: string) => data.set(key, value),
    incr: async (key: string) => {
      const next = Number(data.get(key) ?? 0) + 1
      data.set(key, String(next))
      return next
    },
  }
}
const createMocks = () => ({
  forms: {
    listActive: vi.fn(async () => [{ id: 'a' }]),
    listDefinitions: vi.fn(),
    findById: vi.fn(async (id: string) => ({ id })),
    create: vi.fn(),
    update: vi.fn(async () => 'ok'),
  },
  notices: {
    listActive: vi.fn(),
    isBoardActive: vi.fn(async () => false),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    setBoardActive: vi.fn(),
  },
  shifts: {
    listActive: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
})
const asRepositories = (mocks: ReturnType<typeof createMocks>) =>
  partial<Repositories>(mocks as object)

it('vai ao banco uma vez e, depois de limpar, vai de novo', async () => {
  const cache = createCache(createFakeRedis())
  const repositories = createMocks()
  const cached = withCachedReads(asRepositories(repositories), cache)
  await cached.forms.listActive()
  await expect(cached.forms.listActive()).resolves.toEqual([{ id: 'a' }])
  expect(repositories.forms.listActive).toHaveBeenCalledTimes(1)
  await cached.notices.isBoardActive()
  await expect(cached.notices.isBoardActive()).resolves.toBe(false)
  expect(repositories.notices.isBoardActive).toHaveBeenCalledTimes(1)

  await cache.forget(['forms'])
  await cached.forms.listActive()
  await cached.notices.isBoardActive()
  expect(repositories.forms.listActive).toHaveBeenCalledTimes(2)
  expect(repositories.notices.isBoardActive).toHaveBeenCalledTimes(1)
})

it('separa por argumento', async () => {
  const cached = withCachedReads(
    asRepositories(createMocks()),
    createCache(createFakeRedis()),
  )
  await expect(cached.forms.findById('x')).resolves.toEqual({ id: 'x' })
  await expect(cached.forms.findById('y')).resolves.toEqual({ id: 'y' })
})

it('uma leitura começada antes da mudança não volta a aparecer depois dela', async () => {
  const cache = createCache(createFakeRedis())
  let finish: ((value: string) => void) | undefined
  const slow = cache.remember(
    'forms',
    'k',
    () => new Promise<string>((resolve) => (finish = resolve)),
  )
  await vi.waitFor(() => expect(finish).toBeDefined())
  await cache.forget(['forms'])
  finish?.('velho')
  await slow
  await expect(cache.remember('forms', 'k', async () => 'novo')).resolves.toBe(
    'novo',
  )
})

it('com o Redis fora do ar ou desligado, responde do banco', async () => {
  const fail = async () => Promise.reject(new Error('fora'))
  const broken = createCache({ get: fail, set: fail, incr: fail })
  for (const cache of [broken, noCache]) {
    await expect(
      cache.remember('forms', 'k', async () => 'banco'),
    ).resolves.toBe('banco')
    await expect(cache.forget(['forms'])).resolves.toBeUndefined()
  }
})

it('um erro do banco não é confundido com erro do Redis nem repetido', async () => {
  const load = vi.fn(async () => Promise.reject(new Error('banco')))
  await expect(
    createCache(createFakeRedis()).remember('forms', 'k', load),
  ).rejects.toThrow('banco')
  expect(load).toHaveBeenCalledTimes(1)
})

it('avisa o assunto de cada gravação', async () => {
  const onWrite = vi.fn()
  const tracked = withWriteTracking(asRepositories(createMocks()), onWrite)
  await expect(
    tracked.forms.update('a', partial<ReservationForm>({})),
  ).resolves.toBe('ok')
  await tracked.notices.delete('n')
  await tracked.shifts.delete('t')
  await tracked.forms.findById('a')
  expect(onWrite.mock.calls).toEqual([['forms'], ['notices'], ['shifts']])
})
