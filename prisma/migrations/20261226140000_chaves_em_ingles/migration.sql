ALTER TABLE "forms_reserva" RENAME TO "Form";
ALTER TABLE "Form" RENAME COLUMN "nome" TO "name";
ALTER TABLE "Form" RENAME COLUMN "descricao" TO "description";
ALTER TABLE "Form" RENAME COLUMN "definicao" TO "definition";
ALTER TABLE "Form" RENAME COLUMN "ordem" TO "position";
ALTER TABLE "Form" RENAME COLUMN "ativo" TO "isActive";
ALTER TABLE "Form" RENAME COLUMN "criadoEm" TO "createdAt";
ALTER TABLE "Form" RENAME COLUMN "atualizadoEm" TO "updatedAt";
ALTER TABLE "Form" RENAME CONSTRAINT "forms_reserva_pkey" TO "Form_pkey";

ALTER TABLE "Roteiro" RENAME TO "Attachment";
ALTER TABLE "Attachment" RENAME CONSTRAINT "Roteiro_pkey" TO "Attachment_pkey";
ALTER TABLE "Attachment" RENAME CONSTRAINT "Roteiro_reservationId_fkey" TO "Attachment_reservationId_fkey";

ALTER TABLE "Reservation" RENAME COLUMN "data" TO "date";
ALTER TABLE "Reservation" RENAME COLUMN "ambiente" TO "room";
ALTER TABLE "Reservation" RENAME COLUMN "respostas" TO "answers";
ALTER INDEX "Reservation_userId_data_idx" RENAME TO "Reservation_userId_date_idx";
ALTER INDEX "Reservation_formId_data_idx" RENAME TO "Reservation_formId_date_idx";

CREATE FUNCTION pg_temp.rename_keys(content jsonb, names text[]) RETURNS jsonb AS $$
DECLARE
  renamed text[];
  result text := content::text;
BEGIN
  FOREACH renamed SLICE 1 IN ARRAY names LOOP
    result := replace(result, format('"%s": ', renamed[1]), format('"%s": ', renamed[2]));
  END LOOP;
  RETURN result::jsonb;
END;
$$ LANGUAGE plpgsql;

CREATE FUNCTION pg_temp.rename_ids(content jsonb, key text) RETURNS jsonb AS $$
DECLARE
  renamed text[];
  result text := content::text;
BEGIN
  FOREACH renamed SLICE 1 IN ARRAY ARRAY[['data', 'date'], ['turno', 'shift'], ['ambiente', 'room']] LOOP
    result := replace(
      result,
      format('"%s": "%s"', key, renamed[1]),
      format('"%s": "%s"', key, renamed[2])
    );
  END LOOP;
  RETURN result::jsonb;
END;
$$ LANGUAGE plpgsql;

UPDATE "Form"
SET "definition" = pg_temp.rename_ids(
  pg_temp.rename_ids(
    pg_temp.rename_keys("definition", ARRAY[
      ['cor', 'color'],
      ['imagem', 'image'],
      ['termos', 'terms'],
      ['prefixo', 'prefix'],
      ['bloqueio', 'lock'],
      ['forumPorEmail', 'emailForum'],
      ['antecedenciaDias', 'leadDays'],
      ['etapas', 'steps'],
      ['titulo', 'title'],
      ['descricao', 'description'],
      ['campos', 'fields'],
      ['tipo', 'type'],
      ['rotulo', 'label'],
      ['obrigatorio', 'required'],
      ['largura', 'width'],
      ['papel', 'role'],
      ['maximo', 'max'],
      ['rotuloMinimo', 'minLabel'],
      ['rotuloMaximo', 'maxLabel'],
      ['mostrarQuando', 'showWhen'],
      ['campo', 'field'],
      ['valor', 'value'],
      ['opcoes', 'options'],
      ['grupo', 'group'],
      ['itens', 'items'],
      ['diasIndisponiveis', 'unavailableDays'],
      ['turno', 'shift']
    ]),
    'id'
  ),
  'field'
);

UPDATE "Reservation"
SET "answers" = pg_temp.rename_ids(
  pg_temp.rename_keys("answers", ARRAY[
    ['rotulo', 'label'],
    ['valor', 'value'],
    ['papel', 'role'],
    ['turno', 'shift']
  ]),
  'id'
);

UPDATE "WebhookDelivery" SET "payload" = pg_temp.rename_ids("payload", 'field');

DO $$
DECLARE
  renamed text[];
BEGIN
  FOREACH renamed SLICE 1 IN ARRAY ARRAY[
    ['espaco', 'room'],
    ['codigo', 'code'],
    ['solicitante', 'requester'],
    ['data', 'date'],
    ['turno', 'shift'],
    ['inicio', 'start'],
    ['fim', 'end'],
    ['formulario', 'form'],
    ['resumo', 'summary']
  ] LOOP
    UPDATE "PortalSettings"
    SET
      "inviteTitle" = regexp_replace("inviteTitle", format('\{\{\s*%s\s*\}\}', renamed[1]), format('{{%s}}', renamed[2]), 'g'),
      "inviteDescription" = regexp_replace("inviteDescription", format('\{\{\s*%s\s*\}\}', renamed[1]), format('{{%s}}', renamed[2]), 'g');
  END LOOP;
END $$;
