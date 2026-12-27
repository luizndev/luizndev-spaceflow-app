CREATE FUNCTION pg_temp.convert_software_field(field jsonb) RETURNS SETOF jsonb AS $$
BEGIN
  IF field->>'id' = 'software' AND field->>'type' = 'selecao' THEN
    RETURN NEXT field || '{
      "type": "multiselecao",
      "width": "inteira",
      "placeholder": "Selecione um ou mais softwares"
    }';
  ELSIF field->>'id' = 'softwareOutros' AND field->'showWhen'->>'field' = 'software' THEN
    RETURN NEXT jsonb_build_object(
      'id', 'outrosSoftwares',
      'type', 'itens',
      'label', 'Quais softwares precisam ser instalados?',
      'width', 'inteira',
      'required', true,
      'showWhen', field->'showWhen',
      'itemName', 'software',
      'columns', '[
        { "id": "name", "type": "texto", "label": "Nome do software", "placeholder": "Digite o nome do software" },
        { "id": "license", "type": "selecao", "label": "Pago ou gratuito", "choices": ["Gratuito", "Pago"] },
        { "id": "link", "type": "link", "label": "Link de download", "placeholder": "https://" }
      ]'::jsonb
    );
  ELSIF field->>'id' IN ('licenca', 'link') AND field->'showWhen'->>'field' = 'software' THEN
    RETURN;
  ELSE
    RETURN NEXT field;
  END IF;
END;
$$ LANGUAGE plpgsql;

UPDATE "Form"
SET "definition" = jsonb_set(
  "definition",
  '{steps}',
  (
    SELECT jsonb_agg(
      jsonb_set(
        step.content,
        '{fields}',
        (
          SELECT jsonb_agg(converted.field ORDER BY original.position, converted.position)
          FROM jsonb_array_elements(step.content->'fields') WITH ORDINALITY AS original(field, position),
            LATERAL pg_temp.convert_software_field(original.field) WITH ORDINALITY AS converted(field, position)
        )
      )
      ORDER BY step.position
    )
    FROM jsonb_array_elements("definition"->'steps') WITH ORDINALITY AS step(content, position)
  )
)
WHERE "id" = 'laboratorio';
