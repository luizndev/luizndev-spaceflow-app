import { MAX_FILE_SIZE_IN_BYTES } from '@/domain/files/attachments'
import { findFileField } from '@/domain/forms/form-definition'
import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { AppError } from '@/server/errors/app-error'
import { handleRoute } from '@/server/http/handle-route'
import { readDataAndFile } from '@/server/http/read-body'

const KEY_FORMAT = /^[\w-]{16,100}$/

function readIdempotencyKey(request: Request) {
  const key = request.headers.get('idempotency-key')
  if (key !== null && !KEY_FORMAT.test(key))
    throw new AppError(400, 'Requisição inválida')
  return key
}

export const POST = handleRoute<{ formId: string }>(
  async (request, { params }) => {
    const user = await requireApiUser()
    const { formId } = await params
    const { data, file } = await readDataAndFile(request, {
      maxFileSize: MAX_FILE_SIZE_IN_BYTES,
    })
    const form = await container.forms.findById(formId)
    const fileField = form && findFileField(form.definicao)
    const input = fileField ? { ...data, [fileField.id]: file } : data

    return Response.json(
      await container.createReservation(
        formId,
        input,
        user,
        readIdempotencyKey(request),
      ),
      {
        status: 201,
      },
    )
  },
)
