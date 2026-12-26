export type CacheTopic = 'forms' | 'notices' | 'shifts'

export interface Cache {
  remember<T>(
    topic: CacheTopic,
    key: string,
    load: () => Promise<T>,
  ): Promise<T>
  forget(topics: CacheTopic[]): Promise<void>
}
