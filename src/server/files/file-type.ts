const startsWith = (content: Uint8Array, bytes: number[], offset = 0) =>
  bytes.every((byte, index) => content[offset + index] === byte)

const ascii = (word: string) => [...word].map((letter) => letter.charCodeAt(0))

const MP4_BRAND = /^(isom|iso\d|mp4\d|avc1|hvc1|dash|MSNV|M4V )$/
const isMp4 = (content: Uint8Array) =>
  startsWith(content, ascii('ftyp'), 4) &&
  MP4_BRAND.test(String.fromCharCode(...content.subarray(8, 12)))

interface Signature {
  type: string
  matches: (content: Uint8Array) => boolean
}

const SIGNATURES: Signature[] = [
  {
    type: 'application/pdf',
    matches: (content) => startsWith(content, ascii('%PDF-')),
  },
  {
    type: 'application/zip',
    matches: (content) => startsWith(content, [0x50, 0x4b, 0x03, 0x04]),
  },
  {
    type: 'image/png',
    matches: (content) => startsWith(content, [0x89, ...ascii('PNG')]),
  },
  {
    type: 'image/jpeg',
    matches: (content) => startsWith(content, [0xff, 0xd8, 0xff]),
  },
  {
    type: 'image/webp',
    matches: (content) =>
      startsWith(content, ascii('RIFF')) &&
      startsWith(content, ascii('WEBP'), 8),
  },
  {
    type: 'image/gif',
    matches: (content) => startsWith(content, ascii('GIF8')),
  },
  { type: 'video/mp4', matches: isMp4 },
  {
    type: 'video/webm',
    matches: (content) => startsWith(content, [0x1a, 0x45, 0xdf, 0xa3]),
  },
]

export const detectFileType = (content: Uint8Array) =>
  SIGNATURES.find(({ matches }) => matches(content))?.type ?? null
