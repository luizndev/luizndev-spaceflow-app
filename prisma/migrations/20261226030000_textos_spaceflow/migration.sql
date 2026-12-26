-- O SpaceFlow reserva qualquer espaço ou item: os textos iniciais deixam de falar só de laboratório e aula.
-- Só muda o que ainda está como veio na instalação; o que a administração editou fica como está.

UPDATE "forms_reserva" SET "nome" = 'Salas com computadores' WHERE "id" = 'laboratorio' AND "nome" = 'Laboratório';
UPDATE "forms_reserva" SET "descricao" = 'Espaços equipados com computadores e os programas de que você precisa.' WHERE "id" = 'laboratorio' AND "descricao" = 'Laboratórios de informática para aulas com computador, com os softwares que a turma precisa.';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"termos": "Aceito o termo de uso do Laboratório de Informática. Ao solicitar a reserva, não será possível adicionar softwares ou equipamentos posteriormente."', '"termos": "Aceito o termo de uso do espaço. Ao solicitar a reserva, não será possível adicionar softwares ou itens posteriormente."')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"titulo": "Sobre a aula"', '"titulo": "Sobre a reserva"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"descricao": "Quando vai ser e para quantos alunos."', '"descricao": "Quando vai ser e para quantas pessoas."')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Data da aula"', '"rotulo": "Data da reserva"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Alunos"', '"rotulo": "Participantes"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"placeholder": "Digite a quantidade de alunos"', '"placeholder": "Digite a quantidade de pessoas"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"descricao": "O que precisa estar pronto no laboratório."', '"descricao": "O que precisa estar pronto no espaço."')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Equipamento"', '"rotulo": "Item"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"placeholder": "Selecione um equipamento"', '"placeholder": "Selecione um item"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Esse software ainda não está nos laboratórios e precisa ser instalado antes da aula. Por isso, o prazo mínimo passa a ser de 10 dias de antecedência."', '"rotulo": "Esse software ainda não está nos espaços e precisa ser instalado antes da reserva. Por isso, o prazo mínimo passa a ser de 10 dias de antecedência."')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"titulo": "Escolha o laboratório"', '"titulo": "Escolha o espaço"')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"descricao": "Só aparecem os que funcionam no dia da aula."', '"descricao": "Só aparecem os que funcionam no dia escolhido."')::jsonb WHERE "id" = 'laboratorio';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Laboratório"', '"rotulo": "Espaço"')::jsonb WHERE "id" = 'laboratorio';

UPDATE "forms_reserva" SET "nome" = 'Espaços especializados' WHERE "id" = 'multidisciplinar' AND "nome" = 'Multidisciplinar';
UPDATE "forms_reserva" SET "descricao" = 'Ambientes de saúde, engenharia, arquitetura, esporte e outros usos, com envio do roteiro em PDF.' WHERE "id" = 'multidisciplinar' AND "descricao" = 'Laboratórios de saúde, engenharias, arquitetura e espaços diversos, com envio do roteiro da aula em PDF.';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"termos": "Declaro estar ciente da obrigatoriedade do uso de Equipamentos de Proteção Individual (EPI), tanto por mim quanto por meus alunos, durante todas as atividades que assim o exigirem."', '"termos": "Declaro estar ciente da obrigatoriedade do uso de Equipamentos de Proteção Individual (EPI), tanto por mim quanto pelos participantes, durante todas as atividades que assim o exigirem."')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"titulo": "Sobre a aula"', '"titulo": "Sobre a reserva"')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"descricao": "Quando vai ser e qual turma vai participar."', '"descricao": "Quando vai ser e quem vai participar."')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Data da aula"', '"rotulo": "Data da reserva"')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Alunos"', '"rotulo": "Participantes"')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"placeholder": "Digite a quantidade de alunos"', '"placeholder": "Digite a quantidade de pessoas"')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"titulo": "Escolha o laboratório"', '"titulo": "Escolha o espaço"')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Laboratório"', '"rotulo": "Espaço"')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"descricao": "O PDF com o passo a passo da aula, de até 4 MB."', '"descricao": "O PDF com o passo a passo da atividade, de até 4 MB."')::jsonb WHERE "id" = 'multidisciplinar';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Roteiro da aula"', '"rotulo": "Roteiro da atividade"')::jsonb WHERE "id" = 'multidisciplinar';

UPDATE "forms_reserva" SET "nome" = 'Itens' WHERE "id" = 'equipamento' AND "nome" = 'Equipamento';
UPDATE "forms_reserva" SET "descricao" = 'Projetor, caixa de som, notebook e outros itens para usar onde você precisar.' WHERE "id" = 'equipamento' AND "descricao" = 'Projetor, caixa de som ou notebook para usar na sala de aula ou em um evento.';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"termos": "Declaro que li e aceito os termos de uso para reserva de equipamentos. Ao solicitar a reserva, será iniciado um fórum por e-mail para discutir a viabilidade do empréstimo."', '"termos": "Declaro que li e aceito os termos de uso para reserva de itens. Ao solicitar a reserva, será iniciado um fórum por e-mail para discutir a viabilidade do empréstimo."')::jsonb WHERE "id" = 'equipamento';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Data da aula"', '"rotulo": "Data da reserva"')::jsonb WHERE "id" = 'equipamento';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"titulo": "Equipamento"', '"titulo": "Item"')::jsonb WHERE "id" = 'equipamento';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"rotulo": "Equipamento"', '"rotulo": "Item"')::jsonb WHERE "id" = 'equipamento';
UPDATE "forms_reserva" SET "definicao" = replace("definicao"::text, '"placeholder": "Selecione um equipamento"', '"placeholder": "Selecione um item"')::jsonb WHERE "id" = 'equipamento';

UPDATE "Notice" SET "description" = 'Se o programa ainda não está instalado, escolha "Outros" e informe o link e a licença.' WHERE "id" = 'regra-software' AND "description" = 'Se o programa ainda não está nos laboratórios, escolha "Outros" e informe o link e a licença para a instalação.';
UPDATE "Notice" SET "title" = 'Roteiro em PDF nos espaços especializados' WHERE "id" = 'regra-roteiro' AND "title" = 'Roteiro em PDF no Multidisciplinar';
UPDATE "Notice" SET "description" = 'Anexe o passo a passo da atividade, com até 4 MB. Sem o arquivo, o pedido não é enviado.' WHERE "id" = 'regra-roteiro' AND "description" = 'Anexe o passo a passo da aula, com até 4 MB. Sem o arquivo, o pedido não é enviado.';
UPDATE "Notice" SET "title" = 'Uma reserva por dia em cada sala' WHERE "id" = 'regra-laboratorio' AND "title" = 'Um pedido por laboratório de informática';
UPDATE "Notice" SET "description" = 'Cada sala com computadores aceita uma reserva por dia. As ocupadas aparecem como "Já reservado".' WHERE "id" = 'regra-laboratorio' AND "description" = 'Cada laboratório de informática aceita uma reserva por dia. Os ocupados aparecem como "Já reservado".';
UPDATE "Notice" SET "author" = 'SpaceFlow' WHERE "author" = 'Portal de Reservas';
