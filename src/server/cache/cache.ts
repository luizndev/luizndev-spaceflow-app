import type { Cache, CacheTopic } from '@/server/ports/cache.port'

const TTL_IN_SECONDS = 60
const PREFIX = 'spaceflow:v2'

export interface KeyValueStore {
  get(key: string): Promise<string | null>
  set(key: string, value: string, mode: 'EX', seconds: number): Promise<unknown>
  incr(key: string): Promise<number>
}

export function createCache(store: KeyValueStore): Cache {
  const versionKey = (topic: CacheTopic) => `${PREFIX}:version:${topic}`

  async function read(topic: CacheTopic, key: string) {
    const version = (await store.get(versionKey(topic))) ?? '0'
    const fullKey = `${PREFIX}:${topic}:${version}:${key}`
    return { fullKey, cached: await store.get(fullKey) }
  }

  return {
    async remember<T>(topic: CacheTopic, key: string, load: () => Promise<T>) {
      const found = await read(topic, key).catch(() => null)
      if (found?.cached) return JSON.parse(found.cached) as T
      const value = await load()
      if (found)
        await store
          .set(found.fullKey, JSON.stringify(value), 'EX', TTL_IN_SECONDS)
          .catch(() => {})
      return value
    },
    async forget(topics) {
      await Promise.all(
        topics.map((topic) => store.incr(versionKey(topic)).catch(() => {})),
      )
    },
  }
}

export const noCache: Cache = {
  remember: (_topic, _key, load) => load(),
  forget: async () => {},
}
