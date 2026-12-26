import type { KeyOf } from '@/utils/object'
import type { Cache, CacheTopic } from '@/server/ports/cache.port'
import type { Repositories } from '@/server/ports/repositories.port'

type AsyncMethod = (...args: unknown[]) => Promise<unknown>
type MethodWrapper = (
  topic: CacheTopic,
  name: string,
  method: AsyncMethod,
) => AsyncMethod
type TopicMethods = { [Topic in CacheTopic]: KeyOf<Repositories[Topic]>[] }
type CacheableRepositories = Pick<Repositories, CacheTopic>

const CACHED_READS: TopicMethods = {
  forms: ['listActive', 'listDefinitions', 'findById'],
  notices: ['listActive', 'isBoardActive'],
  shifts: ['listActive'],
}
const WRITES: TopicMethods = {
  forms: ['create', 'update'],
  notices: ['create', 'update', 'delete', 'setBoardActive'],
  shifts: ['create', 'update', 'delete'],
}

function wrapMethods<T extends object>(
  repository: T,
  names: KeyOf<T>[],
  wrap: (name: string, method: AsyncMethod) => AsyncMethod,
): T {
  const wrapped = names.map((name) => [
    name,
    wrap(name, repository[name] as AsyncMethod),
  ])
  return { ...repository, ...Object.fromEntries(wrapped) }
}

const wrapTopics = <T extends CacheableRepositories>(
  repositories: T,
  methods: TopicMethods,
  wrap: MethodWrapper,
): T => ({
  ...repositories,
  forms: wrapMethods(repositories.forms, methods.forms, (name, method) =>
    wrap('forms', name, method),
  ),
  notices: wrapMethods(repositories.notices, methods.notices, (name, method) =>
    wrap('notices', name, method),
  ),
  shifts: wrapMethods(repositories.shifts, methods.shifts, (name, method) =>
    wrap('shifts', name, method),
  ),
})

export const withCachedReads = <T extends CacheableRepositories>(
  repositories: T,
  cache: Cache,
) =>
  wrapTopics(
    repositories,
    CACHED_READS,
    (topic, name, read) =>
      (...args) =>
        cache.remember(topic, `${name}:${JSON.stringify(args)}`, () =>
          read(...args),
        ),
  )

export const withWriteTracking = <T extends CacheableRepositories>(
  repositories: T,
  onWrite: (topic: CacheTopic) => void,
) =>
  wrapTopics(repositories, WRITES, (topic, _name, write) => (...args) => {
    onWrite(topic)
    return write(...args)
  })
