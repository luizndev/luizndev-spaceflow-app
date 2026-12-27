CREATE TABLE "Shift" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsAt" TEXT NOT NULL,
    "endsAt" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Shift_pkey" PRIMARY KEY ("id")
);

INSERT INTO "Shift" ("id", "name", "startsAt", "endsAt") VALUES
    ('matutino', 'Matutino', '07:00', '12:00'),
    ('vespertino', 'Vespertino', '13:00', '17:00'),
    ('noturno', 'Noturno', '19:00', '22:00');

WITH campos AS (
    SELECT
        f."id" AS form_id,
        e.etapa,
        e.posicao_etapa,
        c.campo,
        c.posicao_campo,
        c.campo->>'id' = 'turno' OR c.campo->>'papel' = 'periodo' AS eh_turno
    FROM "forms_reserva" f,
        jsonb_array_elements(f."definicao"->'etapas') WITH ORDINALITY AS e(etapa, posicao_etapa),
        jsonb_array_elements(e.etapa->'campos') WITH ORDINALITY AS c(campo, posicao_campo)
),
com_turno AS (
    SELECT DISTINCT form_id FROM campos WHERE eh_turno
),
novos AS (
    SELECT
        form_id,
        etapa,
        posicao_etapa,
        posicao_campo,
        0 AS ordem,
        CASE
            WHEN eh_turno THEN
                (campo - 'opcoes' - 'mostrarQuando' - 'placeholder')
                || '{"id": "turno", "tipo": "turno", "papel": "periodo", "obrigatorio": true}'
            WHEN (form_id = 'laboratorio' AND campo->>'id' = 'alunos')
                OR (form_id = 'equipamento' AND campo->>'id' = 'ambiente')
                THEN campo - 'largura'
            ELSE campo
        END AS campo
    FROM campos
    UNION ALL
    SELECT
        form_id,
        etapa,
        posicao_etapa,
        posicao_campo,
        1,
        '{"id": "turno", "tipo": "turno", "papel": "periodo", "rotulo": "Turno", "obrigatorio": true}'
    FROM campos
    WHERE campo->>'id' = 'data' AND form_id NOT IN (SELECT form_id FROM com_turno)
),
etapas AS (
    SELECT
        form_id,
        posicao_etapa,
        jsonb_set(etapa, '{campos}', jsonb_agg(campo ORDER BY posicao_campo, ordem)) AS etapa
    FROM novos
    GROUP BY form_id, posicao_etapa, etapa
),
definicoes AS (
    SELECT form_id, jsonb_agg(etapa ORDER BY posicao_etapa) AS etapas
    FROM etapas
    GROUP BY form_id
)
UPDATE "forms_reserva" f
SET "definicao" = jsonb_set(f."definicao", '{etapas}', d.etapas)
    || CASE
        WHEN f."definicao"->>'bloqueio' = 'dia' THEN '{"bloqueio": "turno"}'::jsonb
        ELSE '{}'::jsonb
    END
FROM definicoes d
WHERE d.form_id = f."id";

UPDATE "Reservation" r
SET
    "labSlot" = CASE
        WHEN r."labSlot" LIKE '%|' || s."name"
            THEN left(r."labSlot", -length(s."name")) || s."id"
        ELSE r."labSlot"
    END,
    "respostas" = (
        SELECT jsonb_agg(
            CASE
                WHEN resposta->>'papel' = 'periodo' THEN resposta || jsonb_build_object(
                    'valor', s."name" || ' (' || s."startsAt" || ' às ' || s."endsAt" || ')',
                    'turno', jsonb_build_object(
                        'id', s."id",
                        'name', s."name",
                        'startsAt', s."startsAt",
                        'endsAt', s."endsAt"
                    )
                )
                ELSE resposta
            END
            ORDER BY posicao
        )
        FROM jsonb_array_elements(r."respostas") WITH ORDINALITY AS a(resposta, posicao)
    )
FROM "Shift" s
WHERE r."respostas" @> jsonb_build_array(
    jsonb_build_object('papel', 'periodo', 'valor', s."name")
);

UPDATE "Notice"
SET
    "title" = 'Uma reserva por turno em cada sala',
    "description" = 'Cada sala com computadores aceita uma reserva por turno. As ocupadas aparecem como "Já reservado".'
WHERE "id" = 'regra-laboratorio'
    AND "title" = 'Uma reserva por dia em cada sala'
    AND "description" = 'Cada sala com computadores aceita uma reserva por dia. As ocupadas aparecem como "Já reservado".';
