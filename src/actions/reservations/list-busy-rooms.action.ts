'use server'

import { container } from '@/server/container'
import { runUserAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function listBusyRoomsAction(formId: string, date: string) {
  return runUserAction(
    async () =>
      (await container.listBusyRooms(readId(formId), { date: date })).busyRooms,
  )
}
