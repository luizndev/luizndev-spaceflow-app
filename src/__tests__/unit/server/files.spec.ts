import { readAttachment } from '@/server/files/attachment'
import { detectFileType } from '@/server/files/file-type'
import { createFileResponse } from '@/server/http/byte-range'

const bytes = (text: string) =>
  Uint8Array.from(text, (letter) => letter.charCodeAt(0))

it.each([
  ['GIF89a....', 'image/gif'],
  ['\0\0\0\x20ftypisom', 'video/mp4'],
  ['\0\0\0\x20ftypheic', undefined],
  ['\x1a\x45\xdf\xa3', 'video/webm'],
  ['<svg onload>', undefined],
])('reconhece o arquivo pelo conteúdo: %j', (content, type) => {
  expect(detectFileType(bytes(content)) ?? undefined).toBe(type)
})

describe('arquivo do pedido', () => {
  const read = (name: string, content: string) =>
    readAttachment(new File([bytes(content)], name), 'roteiro')
  it.each([
    ['a.pdf', '%PDF-1.7', 'application/pdf'],
    ['a.jpg', '\x89PNG', 'image/png'],
    ['a.docx', 'PK\x03\x04', expect.stringContaining('wordprocessingml')],
  ])('aceita %s', async (name, content, contentType) => {
    expect(await read(name, content)).toMatchObject({
      fileName: name,
      contentType,
    })
  })
  it.each([
    ['a.pdf', '<html>'],
    ['a.docx', '%PDF-1.7'],
    ['a.png', 'GIF_'],
  ])('recusa %s com outro conteúdo', async (name, content) => {
    await expect(read(name, content)).rejects.toMatchObject({
      fields: { roteiro: expect.any(String) },
    })
  })
})

describe('vídeo em pedaços', () => {
  const respond = (range: string | null) =>
    createFileResponse(bytes('0123456789'), range, {
      'Content-Type': 'video/mp4',
    })
  it.each([
    [null, 200, '0123456789', null],
    ['bytes=2-4', 206, '234', 'bytes 2-4/10'],
    ['bytes=7-', 206, '789', 'bytes 7-9/10'],
    ['bytes=-3', 206, '789', 'bytes 7-9/10'],
    ['bytes=8-99', 206, '89', 'bytes 8-9/10'],
    ['bytes=10-', 416, '', 'bytes */10'],
    ['bytes=abc', 200, '0123456789', null],
  ])('%s', async (range, status, body, contentRange) => {
    const response = respond(range)
    expect(response.status).toBe(status)
    expect(await response.text()).toBe(body)
    expect(response.headers.get('Content-Range')).toBe(contentRange)
  })
})
