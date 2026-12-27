-- CreateTable
CREATE TABLE "ReservationCategory" (
    "type" "ReservationType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "ReservationCategory_pkey" PRIMARY KEY ("type")
);

INSERT INTO "ReservationCategory" ("type", "title", "description") VALUES
  ('INFORMATICA', 'Laboratório', 'Laboratórios de informática para aulas com computador, com os softwares que a turma precisa.'),
  ('MULTIDISCIPLINAR', 'Multidisciplinar', 'Laboratórios de saúde, engenharias, arquitetura e espaços diversos, com envio do roteiro da aula em PDF.'),
  ('EQUIPAMENTO', 'Equipamento', 'Projetor, caixa de som ou notebook para usar na sala de aula ou em um evento.');
