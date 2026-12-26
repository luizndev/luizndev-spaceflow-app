export interface StoredFile {
  content: Uint8Array<ArrayBuffer>
  contentType: string
}

export interface NamedFile extends StoredFile {
  fileName: string
}
