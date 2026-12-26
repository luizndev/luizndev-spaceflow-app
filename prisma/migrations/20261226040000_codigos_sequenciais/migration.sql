-- Códigos em sequência por prefixo: IT-1, IT-2, LAB-1...
CREATE TABLE "ReservationCounter" (
    "prefix" TEXT NOT NULL,
    "lastNumber" INTEGER NOT NULL,

    CONSTRAINT "ReservationCounter_pkey" PRIMARY KEY ("prefix")
);

UPDATE "forms_reserva" SET "definicao" = jsonb_set("definicao", '{prefixo}', '"LAB"')
WHERE "id" = 'multidisciplinar' AND "definicao"->>'prefixo' = 'LABS';

-- Os pedidos que já existem são renumerados na ordem em que chegaram, na lista e na auditoria.
CREATE TEMPORARY TABLE "novos_codigos" AS
SELECT r."id", r."token" AS "antigo", f."definicao"->>'prefixo' AS "prefixo",
       row_number() OVER (PARTITION BY f."definicao"->>'prefixo' ORDER BY r."createdAt", r."id") AS "numero"
FROM "Reservation" r JOIN "forms_reserva" f ON f."id" = r."formId";

UPDATE "Reservation" r SET "token" = n."prefixo" || '-' || n."numero" FROM "novos_codigos" n WHERE r."id" = n."id";
UPDATE "AuditLog" a SET "target" = n."prefixo" || '-' || n."numero" FROM "novos_codigos" n WHERE a."target" = n."antigo";

INSERT INTO "ReservationCounter" ("prefix", "lastNumber")
SELECT "prefixo", max("numero") FROM "novos_codigos" GROUP BY "prefixo";

DROP TABLE "novos_codigos";
