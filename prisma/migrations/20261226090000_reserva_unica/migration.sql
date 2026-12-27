-- O mesmo envio, repetido por clique duplo ou queda de rede, vira um pedido só.
ALTER TABLE "Reservation" ADD COLUMN "idempotencyKey" TEXT;
CREATE UNIQUE INDEX "Reservation_userId_idempotencyKey_key" ON "Reservation"("userId", "idempotencyKey");

-- Espaços especializados passam a ter um pedido por espaço, dia e turno. Pedidos antigos continuam como estão.
UPDATE "forms_reserva"
SET "definicao" = jsonb_set("definicao", '{bloqueio}', '"turno"')
WHERE "id" = 'multidisciplinar'
  AND "definicao" ->> 'bloqueio' = 'nenhum'
  AND jsonb_path_exists("definicao", '$.etapas[*].campos[*] ? (@.papel == "periodo" && @.obrigatorio == true && !exists(@.mostrarQuando))');
