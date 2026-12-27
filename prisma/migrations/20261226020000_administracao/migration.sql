-- Papéis: todo mundo que era USER passa a ser PROFESSOR.
ALTER TYPE "Role" RENAME VALUE 'USER' TO 'PROFESSOR';
ALTER TYPE "Role" ADD VALUE 'EDITOR' BEFORE 'ADMIN';

-- Os formulários de reserva deixam o código e passam a viver no banco.
CREATE TABLE "forms_reserva" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "definicao" JSONB NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forms_reserva_pkey" PRIMARY KEY ("id")
);

INSERT INTO "forms_reserva" ("id", "nome", "descricao", "definicao", "ordem") VALUES
  ('laboratorio', 'Laboratório', 'Laboratórios de informática para aulas com computador, com os softwares que a turma precisa.', '{"prefixo":"IT","cor":"primaria","imagem":"informatica-1","antecedenciaDias":7,"bloqueio":"dia","forumPorEmail":false,"termos":"Aceito o termo de uso do Laboratório de Informática. Ao solicitar a reserva, não será possível adicionar softwares ou equipamentos posteriormente.","etapas":[{"titulo":"Sobre a aula","descricao":"Quando vai ser e para quantos alunos.","campos":[{"id":"data","tipo":"data","rotulo":"Data da aula","obrigatorio":true},{"id":"modalidade","tipo":"texto","rotulo":"Modalidade","obrigatorio":true,"placeholder":"Digite a modalidade"},{"id":"alunos","tipo":"numero","rotulo":"Alunos","obrigatorio":true,"placeholder":"Digite a quantidade de alunos","maximo":1000,"papel":"detalhe","largura":"inteira"}]},{"titulo":"Recursos","descricao":"O que precisa estar pronto no laboratório.","campos":[{"id":"software","tipo":"selecao","rotulo":"Software","obrigatorio":true,"placeholder":"Selecione um software","opcoes":[{"grupo":"Saúde","itens":[{"valor":"ImageScope","rotulo":"Laminário Digital"},{"valor":"Algetec","rotulo":"Algetec"}]},{"grupo":"Tecnologia","itens":[{"valor":"Visual Studio Code","rotulo":"Visual Studio Code"},{"valor":"Apenas Internet","rotulo":"Apenas Internet"},{"valor":"XAMPP","rotulo":"XAMPP"},{"valor":"Office","rotulo":"Office"},{"valor":"MySQL","rotulo":"MySQL"}]},{"grupo":"Engenharias, Agronomia & Arquitetura","itens":[{"valor":"AutoCAD","rotulo":"AutoCAD"},{"valor":"Revit","rotulo":"Revit"},{"valor":"SketchUp","rotulo":"SketchUp"},{"valor":"MD Solids","rotulo":"MD Solids"}]},{"grupo":"Caso não encontre o software desejado","itens":[{"valor":"Outros","rotulo":"Outros","antecedenciaDias":10}]}]},{"id":"equipamento","tipo":"selecao","rotulo":"Equipamento","obrigatorio":true,"placeholder":"Selecione um equipamento","opcoes":[{"grupo":"Informática","itens":[{"valor":"Datashow (Projetor, Cabo de Força e cabo VGA)","rotulo":"Datashow (Projetor, Cabo de Força e cabo VGA)"},{"valor":"Caixa de Som","rotulo":"Caixa de Som"},{"valor":"Notebook","rotulo":"Notebook"},{"valor":"Nenhum","rotulo":"Nenhum"}]}]},{"id":"avisoInstalacao","tipo":"aviso","rotulo":"Esse software ainda não está nos laboratórios e precisa ser instalado antes da aula. Por isso, o prazo mínimo passa a ser de 10 dias de antecedência.","largura":"inteira","mostrarQuando":{"campo":"software","valor":"Outros"}},{"id":"softwareOutros","tipo":"texto","rotulo":"Especificar","obrigatorio":true,"placeholder":"Digite o nome do software","mostrarQuando":{"campo":"software","valor":"Outros"}},{"id":"licenca","tipo":"texto","rotulo":"Esse software é pago ou gratuito?","obrigatorio":true,"placeholder":"Digite pago ou gratuito","mostrarQuando":{"campo":"software","valor":"Outros"}},{"id":"link","tipo":"texto","rotulo":"Link de download","obrigatorio":true,"placeholder":"Digite o link","largura":"inteira","mostrarQuando":{"campo":"software","valor":"Outros"}},{"id":"observacao","tipo":"texto","rotulo":"Observação","obrigatorio":false,"placeholder":"Digite suas observações","largura":"inteira"}]},{"titulo":"Escolha o laboratório","descricao":"Só aparecem os que funcionam no dia da aula.","campos":[{"id":"ambiente","tipo":"laboratorio","rotulo":"Laboratório","obrigatorio":true,"largura":"inteira","opcoes":[{"grupo":"Informática Básica","itens":[{"valor":"Laboratório de Informática 1","rotulo":"Laboratório de Informática 1","imagem":"informatica-1"},{"valor":"Laboratório de Informática 2","rotulo":"Laboratório de Informática 2","imagem":"informatica-2"},{"valor":"Laboratório de Informática 5","rotulo":"Laboratório de Informática 5","imagem":"informatica-5","diasIndisponiveis":[1,2,3,4,5]}]},{"grupo":"Informática Avançada","itens":[{"valor":"Laboratório de Informática 8","rotulo":"Laboratório de Informática 8","imagem":"informatica-8","diasIndisponiveis":[3,5]},{"valor":"Laboratório de Informática 9","rotulo":"Laboratório de Informática 9","imagem":"informatica-9","diasIndisponiveis":[1,3,4,5]}]}]}]}]}'::jsonb, 1),
  ('multidisciplinar', 'Multidisciplinar', 'Laboratórios de saúde, engenharias, arquitetura e espaços diversos, com envio do roteiro da aula em PDF.', '{"prefixo":"LABS","cor":"ambar","imagem":"microscopia","antecedenciaDias":7,"bloqueio":"nenhum","forumPorEmail":false,"termos":"Declaro estar ciente da obrigatoriedade do uso de Equipamentos de Proteção Individual (EPI), tanto por mim quanto por meus alunos, durante todas as atividades que assim o exigirem.","etapas":[{"titulo":"Sobre a aula","descricao":"Quando vai ser e qual turma vai participar.","campos":[{"id":"data","tipo":"data","rotulo":"Data da aula","obrigatorio":true},{"id":"turno","tipo":"selecao","rotulo":"Turno","obrigatorio":true,"placeholder":"Selecione um turno","papel":"periodo","opcoes":[{"grupo":"Turnos","itens":[{"valor":"Matutino","rotulo":"Matutino"},{"valor":"Vespertino","rotulo":"Vespertino"},{"valor":"Noturno","rotulo":"Noturno"}]}]},{"id":"modalidade","tipo":"texto","rotulo":"Modalidade","obrigatorio":true,"placeholder":"Digite a modalidade"},{"id":"alunos","tipo":"numero","rotulo":"Alunos","obrigatorio":true,"placeholder":"Digite a quantidade de alunos","maximo":1000,"papel":"detalhe"},{"id":"curso","tipo":"texto","rotulo":"Curso","obrigatorio":true,"placeholder":"Digite o curso"},{"id":"semestre","tipo":"texto","rotulo":"Semestre","obrigatorio":true,"placeholder":"Digite o semestre"},{"id":"disciplina","tipo":"texto","rotulo":"Disciplina","obrigatorio":true,"placeholder":"Digite a disciplina"},{"id":"tema","tipo":"texto","rotulo":"Tema","obrigatorio":true,"placeholder":"Digite o tema","papel":"titulo"}]},{"titulo":"Escolha o laboratório","descricao":"Os que já têm pedido no dia aparecem marcados.","campos":[{"id":"ambiente","tipo":"laboratorio","rotulo":"Laboratório","obrigatorio":true,"largura":"inteira","opcoes":[{"grupo":"Saúde","itens":[{"valor":"Analises Clinicas e Parasitologia e Líquidos Corporais","rotulo":"Analises Clinicas e Parasitologia e Líquidos Corporais","imagem":"microscopia"},{"valor":"Anatomia I","rotulo":"Anatomia I","imagem":"anatomia"},{"valor":"Anatomia II","rotulo":"Anatomia II","imagem":"anatomia"},{"valor":"Bioquímica / Microbiologia","rotulo":"Bioquímica / Microbiologia","imagem":"microscopia"},{"valor":"Clinica de Estética","rotulo":"Clinica de Estética","imagem":"clinica"},{"valor":"Clinica de Farmacia","rotulo":"Clinica de Farmacia","imagem":"farmacia"},{"valor":"Clinica de Nutrição","rotulo":"Clinica de Nutrição","imagem":"clinica"},{"valor":"Clinica de Odontologia","rotulo":"Clinica de Odontologia","imagem":"odontologia"},{"valor":"Clinica de Piscologia","rotulo":"Clinica de Piscologia","imagem":"clinica"},{"valor":"Enfermagem","rotulo":"Enfermagem","imagem":"enfermagem"},{"valor":"Estética Facial e Corporal","rotulo":"Estética Facial e Corporal","imagem":"clinica"},{"valor":"Fisioterapia I","rotulo":"Fisioterapia I","imagem":"enfermagem"},{"valor":"Fisioterapia  II","rotulo":"Fisioterapia  II","imagem":"enfermagem"},{"valor":"Microscopia I","rotulo":"Microscopia I","imagem":"microscopia"},{"valor":"Microscopia II","rotulo":"Microscopia II","imagem":"microscopia"},{"valor":"Pré-clínico de Odontologia","rotulo":"Pré-clínico de Odontologia","imagem":"odontologia"},{"valor":"Tecnologia Farmacêutica / Cosmetologia","rotulo":"Tecnologia Farmacêutica / Cosmetologia","imagem":"farmacia"}]},{"grupo":"Arquitetura e Engenharias","itens":[{"valor":"Construção Civil","rotulo":"Construção Civil","imagem":"engenharia"},{"valor":"Desenho Técnico I","rotulo":"Desenho Técnico I","imagem":"desenho"},{"valor":"Desenho Técnico II","rotulo":"Desenho Técnico II","imagem":"desenho"},{"valor":"Elétrica e Eletrônica","rotulo":"Elétrica e Eletrônica","imagem":"eletronica"},{"valor":"Física e Resistencia de Materiais I","rotulo":"Física e Resistencia de Materiais I","imagem":"engenharia"},{"valor":"Física e Resistencia de Materiais II","rotulo":"Física e Resistencia de Materiais II","imagem":"engenharia"},{"valor":"Hardware e Telecomunicações","rotulo":"Hardware e Telecomunicações","imagem":"eletronica"},{"valor":"Hidráulica","rotulo":"Hidráulica","imagem":"engenharia"},{"valor":"Maquetaria","rotulo":"Maquetaria","imagem":"desenho"},{"valor":"Motores e Tecnologia de Soldagem","rotulo":"Motores e Tecnologia de Soldagem","imagem":"engenharia"},{"valor":"Processos Químicos","rotulo":"Processos Químicos","imagem":"quimica"},{"valor":"Química I","rotulo":"Química I","imagem":"quimica"},{"valor":"Química II","rotulo":"Química II","imagem":"quimica"},{"valor":"Química III","rotulo":"Química III","imagem":"quimica"},{"valor":"Sementes","rotulo":"Sementes","imagem":"viveiro"},{"valor":"Sistemas Térmicos","rotulo":"Sistemas Térmicos","imagem":"engenharia"},{"valor":"Solos e Topografia","rotulo":"Solos e Topografia","imagem":"viveiro"}]},{"grupo":"Diversos","itens":[{"valor":"Auditorio","rotulo":"Auditorio","imagem":"auditorio"},{"valor":"Biodiversidade e Biotecnologia","rotulo":"Biodiversidade e Biotecnologia","imagem":"microscopia"},{"valor":"Cozinha Pedagógica / Tecnologia de alimentos","rotulo":"Cozinha Pedagógica / Tecnologia de alimentos","imagem":"cozinha"},{"valor":"Ciências Morfofuncionais","rotulo":"Ciências Morfofuncionais","imagem":"anatomia"},{"valor":"Imagem Pessoal","rotulo":"Imagem Pessoal","imagem":"clinica"},{"valor":"NPJ","rotulo":"NPJ","imagem":"sala"},{"valor":"Pista de Atletismo","rotulo":"Pista de Atletismo","imagem":"quadra"},{"valor":"Quadra Poliesportiva","rotulo":"Quadra Poliesportiva","imagem":"quadra"},{"valor":"Sala de Dança","rotulo":"Sala de Dança","imagem":"quadra"},{"valor":"Viveiro","rotulo":"Viveiro","imagem":"viveiro"}]}]}]},{"titulo":"Roteiro","descricao":"O PDF com o passo a passo da aula, de até 4 MB.","campos":[{"id":"roteiro","tipo":"arquivo","rotulo":"Roteiro da aula","obrigatorio":true,"largura":"inteira"},{"id":"observacao","tipo":"texto","rotulo":"Observação","obrigatorio":false,"placeholder":"Digite suas observações","largura":"inteira"}]}]}'::jsonb, 2),
  ('equipamento', 'Equipamento', 'Projetor, caixa de som ou notebook para usar na sala de aula ou em um evento.', '{"prefixo":"EQP","cor":"azul","imagem":"equipamento","antecedenciaDias":7,"bloqueio":"nenhum","forumPorEmail":true,"termos":"Declaro que li e aceito os termos de uso para reserva de equipamentos. Ao solicitar a reserva, será iniciado um fórum por e-mail para discutir a viabilidade do empréstimo.","etapas":[{"titulo":"Sobre o uso","descricao":"Quando e onde você vai precisar.","campos":[{"id":"data","tipo":"data","rotulo":"Data da aula","obrigatorio":true},{"id":"modalidade","tipo":"texto","rotulo":"Modalidade","obrigatorio":false,"placeholder":"Digite a modalidade"},{"id":"ambiente","tipo":"texto","rotulo":"Ambiente","obrigatorio":true,"placeholder":"Digite o ambiente que irá utilizar","largura":"inteira"}]},{"titulo":"Equipamento","descricao":"O que deve ser separado para você.","campos":[{"id":"equipamento","tipo":"selecao","rotulo":"Equipamento","obrigatorio":true,"placeholder":"Selecione um equipamento","opcoes":[{"grupo":"Informática","itens":[{"valor":"Datashow (Projetor, Cabo de Força e cabo VGA)","rotulo":"Datashow (Projetor, Cabo de Força e cabo VGA)"},{"valor":"Caixa de Som","rotulo":"Caixa de Som"},{"valor":"Notebook","rotulo":"Notebook"},{"valor":"Nenhum","rotulo":"Nenhum"}]}],"largura":"inteira","papel":"titulo"},{"id":"observacao","tipo":"texto","rotulo":"Observação","obrigatorio":false,"placeholder":"Digite suas observações","largura":"inteira"}]}]}'::jsonb, 3);

-- Mantém os textos que já tenham sido editados na tabela antiga.
UPDATE "forms_reserva" f SET "nome" = c."title", "descricao" = c."description"
FROM "ReservationCategory" c
WHERE f."id" = CASE c."type" WHEN 'INFORMATICA' THEN 'laboratorio' WHEN 'MULTIDISCIPLINAR' THEN 'multidisciplinar' ELSE 'equipamento' END;
DROP TABLE "ReservationCategory";

-- As colunas de cada tipo viram uma lista de respostas, na ordem do formulário.
ALTER TABLE "Reservation" ADD COLUMN "formId" TEXT, ADD COLUMN "respostas" JSONB NOT NULL DEFAULT '[]';
UPDATE "Reservation" r SET
  "formId" = CASE r."type" WHEN 'INFORMATICA' THEN 'laboratorio' WHEN 'MULTIDISCIPLINAR' THEN 'multidisciplinar' ELSE 'equipamento' END,
  "respostas" = COALESCE((
    SELECT jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', a.id, 'rotulo', a.rotulo, 'valor', a.valor, 'papel', a.papel)) ORDER BY a.ordem)
    FROM (VALUES
    (1, 'modalidade', 'Modalidade', r."modalidade"::text, NULL),
    (2, 'alunos', 'Alunos', r."alunos"::text, 'detalhe'),
    (3, 'turno', 'Turno', r."turno"::text, 'periodo'),
    (4, 'curso', 'Curso', r."curso"::text, NULL),
    (5, 'semestre', 'Semestre', r."semestre"::text, NULL),
    (6, 'disciplina', 'Disciplina', r."disciplina"::text, NULL),
    (7, 'tema', 'Tema', r."tema"::text, 'titulo'),
    (8, 'software', 'Software', r."software"::text, NULL),
    (9, 'equipamento', 'Equipamento', r."equipamento"::text, CASE WHEN r."type" = 'EQUIPAMENTO' THEN 'titulo' END),
    (10, 'observacao', 'Observação', r."observacao"::text, NULL),
    (11, 'roteiro', 'Roteiro', (SELECT p."fileName" FROM "Roteiro" p WHERE p."reservationId" = r."id"), NULL)
    ) AS a(ordem, id, rotulo, valor, papel)
    WHERE a.valor <> ''
  ), '[]');
-- Pedido negado não segura mais o laboratório.
UPDATE "Reservation" SET "labSlot" = CASE WHEN "status" = 'NEGADO' THEN NULL ELSE "formId" || '|' || "labSlot" END WHERE "labSlot" IS NOT NULL;

ALTER TABLE "Reservation" ALTER COLUMN "formId" SET NOT NULL,
  DROP COLUMN "type", DROP COLUMN "modalidade", DROP COLUMN "alunos", DROP COLUMN "equipamento", DROP COLUMN "software",
  DROP COLUMN "curso", DROP COLUMN "turno", DROP COLUMN "semestre", DROP COLUMN "disciplina", DROP COLUMN "tema", DROP COLUMN "observacao";
DROP TYPE "ReservationType";
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_formId_fkey" FOREIGN KEY ("formId") REFERENCES "forms_reserva"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Reservation_formId_data_idx" ON "Reservation"("formId", "data");

-- Quais formulários cada editor administra.
CREATE TABLE "FormEditor" (
    "userId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,

    CONSTRAINT "FormEditor_pkey" PRIMARY KEY ("userId","formId")
);
ALTER TABLE "FormEditor" ADD CONSTRAINT "FormEditor_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FormEditor" ADD CONSTRAINT "FormEditor_formId_fkey" FOREIGN KEY ("formId") REFERENCES "forms_reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Notice" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

-- Uma linha só, com o que vale para o portal inteiro.
CREATE TABLE "PortalSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "isBoardActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PortalSettings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PortalSettings_uma_linha" CHECK ("id" = 1)
);
INSERT INTO "PortalSettings" DEFAULT VALUES;

CREATE TYPE "Audience" AS ENUM ('TODOS', 'PROFESSORES', 'EDITORES');
CREATE TABLE "Announcement" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "audience" "Audience" NOT NULL DEFAULT 'TODOS',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Announcement_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "AnnouncementImage" (
    "announcementId" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "contentType" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnnouncementImage_pkey" PRIMARY KEY ("announcementId")
);
CREATE TABLE "AnnouncementView" (
    "announcementId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnnouncementView_pkey" PRIMARY KEY ("announcementId","userId")
);
ALTER TABLE "AnnouncementImage" ADD CONSTRAINT "AnnouncementImage_announcementId_fkey" FOREIGN KEY ("announcementId") REFERENCES "Announcement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AnnouncementView" ADD CONSTRAINT "AnnouncementView_announcementId_fkey" FOREIGN KEY ("announcementId") REFERENCES "Announcement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AnnouncementView" ADD CONSTRAINT "AnnouncementView_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Nome e e-mail são copiados: o registro continua legível mesmo que a conta seja apagada.
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "details" TEXT NOT NULL DEFAULT '',
    "actorId" TEXT,
    "actorName" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");
