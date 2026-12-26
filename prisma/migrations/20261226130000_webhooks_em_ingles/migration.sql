DO $$
DECLARE
  renamed text[];
BEGIN
  FOREACH renamed SLICE 1 IN ARRAY ARRAY[
    ['data', 'date'],
    ['dados', 'data'],
    ['evento', 'event'],
    ['descricao', 'description'],
    ['ocorridoEm', 'occurredAt'],
    ['autor', 'actor'],
    ['nome', 'name'],
    ['alvo', 'target'],
    ['detalhes', 'details'],
    ['codigo', 'code'],
    ['statusAnterior', 'previousStatus'],
    ['formulario', 'form'],
    ['formularios', 'forms'],
    ['espaco', 'space'],
    ['solicitante', 'requester'],
    ['respostas', 'answers'],
    ['campo', 'field'],
    ['pergunta', 'question'],
    ['resposta', 'answer'],
    ['usuario', 'user'],
    ['papel', 'role'],
    ['cargo', 'jobTitle'],
    ['primeiroAcesso', 'firstAccess']
  ] LOOP
    UPDATE "WebhookDelivery"
    SET "payload" = replace("payload"::text, format('"%s": ', renamed[1]), format('"%s": ', renamed[2]))::jsonb;
  END LOOP;
END $$;

UPDATE "WebhookDelivery" AS delivery
SET
  "event" = renamed."new",
  "payload" = jsonb_set(delivery."payload", '{event}', to_jsonb(renamed."new"))
FROM (
  VALUES
    ('pedido.criado', 'reservation.created'),
    ('pedido.status_alterado', 'reservation.status_changed'),
    ('usuario.entrou', 'user.logged_in'),
    ('usuario.excluido', 'user.deleted'),
    ('usuario.alterado', 'user.updated'),
    ('formulario.criado', 'form.created'),
    ('formulario.alterado', 'form.updated'),
    ('foto.enviada', 'photo.uploaded'),
    ('aviso.criado', 'notice.created'),
    ('aviso.alterado', 'notice.updated'),
    ('aviso.excluido', 'notice.deleted'),
    ('mural.alterado', 'notice_board.updated'),
    ('comunicado.criado', 'announcement.created'),
    ('comunicado.alterado', 'announcement.updated'),
    ('comunicado.excluido', 'announcement.deleted'),
    ('turno.criado', 'shift.created'),
    ('turno.alterado', 'shift.updated'),
    ('turno.excluido', 'shift.deleted'),
    ('convite.alterado', 'invite.updated'),
    ('webhook.criado', 'webhook.created'),
    ('webhook.alterado', 'webhook.updated'),
    ('webhook.excluido', 'webhook.deleted'),
    ('webhook.teste', 'webhook.test')
) AS renamed ("old", "new")
WHERE delivery."event" = renamed."old";
