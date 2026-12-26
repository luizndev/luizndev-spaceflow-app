import { Client } from 'pg'
import { E2E_SERVICES } from '../../support/test-services'

interface SeededReservation {
  email: string
  data: string
  ambientes: string[]
}

export async function seedEquipmentReservations({
  email,
  data,
  ambientes,
}: SeededReservation) {
  const client = new Client({ connectionString: E2E_SERVICES.databaseUrl })
  await client.connect()
  const respostas = JSON.stringify([
    {
      id: 'equipamento',
      rotulo: 'Item',
      valor: 'Notebook',
      papel: 'titulo',
    },
    { id: 'observacao', rotulo: 'Observação', valor: 'Dois cabos' },
  ])
  try {
    await client.query(
      `INSERT INTO "Reservation" ("id", "token", "formId", "data", "ambiente", "respostas", "userId")
       SELECT gen_random_uuid()::text, 'EQP-' || (900000 + floor(random() * 90000)::int * 10 + ordem),
              'equipamento', $2::date, ambiente, $3::jsonb, "User"."id"
       FROM "User", unnest($4::text[]) WITH ORDINALITY AS lista(ambiente, ordem)
       WHERE "User"."email" = $1`,
      [email, data, respostas, ambientes],
    )
  } finally {
    await client.end()
  }
}
