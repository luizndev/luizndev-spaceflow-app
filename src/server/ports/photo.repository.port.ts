import type { StoredFile } from './stored-file.port'

export interface PhotoRepository {
  create(photo: StoredFile): Promise<{ id: string }>
  findById(id: string): Promise<StoredFile | null>
  listIds(): Promise<string[]>
}
