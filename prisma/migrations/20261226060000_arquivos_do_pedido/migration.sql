-- O pedido passa a aceitar imagem e arquivos do Office. Os que já existem são todos PDF.
ALTER TABLE "Roteiro" ADD COLUMN "contentType" TEXT NOT NULL DEFAULT 'application/pdf';
ALTER TABLE "Roteiro" ALTER COLUMN "contentType" DROP DEFAULT;

-- Observação vira área de texto em todos os formulários.
UPDATE "forms_reserva" SET "definicao" = jsonb_set("definicao", '{etapas}', (
  SELECT jsonb_agg(jsonb_set(etapa, '{campos}', (
    SELECT COALESCE(jsonb_agg(
      CASE WHEN campo->>'id' = 'observacao' AND campo->>'tipo' = 'texto' THEN campo || '{"tipo":"paragrafo"}' ELSE campo END
      ORDER BY posicao), '[]')
    FROM jsonb_array_elements(etapa->'campos') WITH ORDINALITY AS c(campo, posicao)
  )) ORDER BY ordem)
  FROM jsonb_array_elements("definicao"->'etapas') WITH ORDINALITY AS e(etapa, ordem)
));
