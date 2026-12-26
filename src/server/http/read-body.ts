import { AppError } from '@/server/errors/app-error'

const FORM_FIELDS_MARGIN_IN_BYTES = 256 * 1024

interface DataAndFile {
  data: Record<string, unknown>
  file: File | null
}

export async function readDataAndFile(
  request: Request,
  { maxFileSize }: { maxFileSize: number },
): Promise<DataAndFile> {
  const size = Number(request.headers.get('content-length'))
  if (size > maxFileSize + FORM_FIELDS_MARGIN_IN_BYTES) {
    throw new AppError(
      413,
      `O arquivo deve ter até ${maxFileSize / 1024 / 1024} MB`,
    )
  }

  try {
    const form = await request.formData()
    const file = form.get('arquivo')
    const data = JSON.parse(String(form.get('dados')))
    if (!data || typeof data !== 'object' || Array.isArray(data))
      throw new Error('dados inválidos')
    return { data, file: file instanceof File ? file : null }
  } catch {
    throw new AppError(400, 'Requisição inválida')
  }
}
