export function createFileResponse(
  content: Uint8Array<ArrayBuffer>,
  range: string | null,
  headers: Record<string, string>,
) {
  const size = content.byteLength
  const base = {
    ...headers,
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
  }
  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(range ?? '') ?? []
  if (!first && !last) return new Response(content, { headers: base })

  const start = first ? Number(first) : Math.max(size - Number(last), 0)
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { ...base, 'Content-Range': `bytes */${size}` },
    })

  return new Response(content.subarray(start, end + 1), {
    status: 206,
    headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${size}` },
  })
}
