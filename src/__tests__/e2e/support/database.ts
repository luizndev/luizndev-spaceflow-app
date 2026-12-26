import { Client } from 'pg'
import { E2E_SERVICES } from '../../support/test-services'

interface SeededReservation {
  email: string
  date: string
  rooms: string[]
}

export async function seedEquipmentReservations({
  email,
  date,
  rooms,
}: SeededReservation) {
  const client = new Client({ connectionString: E2E_SERVICES.databaseUrl })
  await client.connect()
  const answers = JSON.stringify([
    {
      id: 'equipamento',
      label: 'Item',
      value: 'Notebook',
      role: 'titulo',
    },
    { id: 'observacao', label: 'Observação', value: 'Dois cabos' },
  ])
  try {
    await client.query(
      `INSERT INTO "Reservation" ("id", "token", "formId", "date", "room", "answers", "userId")
       SELECT gen_random_uuid()::text, 'EQP-' || (900000 + floor(random() * 90000)::int * 10 + position),
              'equipamento', $2::date, room, $3::jsonb, "User"."id"
       FROM "User", unnest($4::text[]) WITH ORDINALITY AS list(room, position)
       WHERE "User"."email" = $1`,
      [email, date, answers, rooms],
    )
  } finally {
    await client.end()
  }
}
