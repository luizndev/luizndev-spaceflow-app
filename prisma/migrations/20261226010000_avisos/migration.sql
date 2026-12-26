-- CreateEnum
CREATE TYPE "NoticeCategory" AS ENUM ('AVISO', 'MANUTENCAO', 'EVENTO');

-- CreateTable
CREATE TABLE "Notice" (
    "id" TEXT NOT NULL,
    "category" "NoticeCategory" NOT NULL DEFAULT 'AVISO',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "isUrgent" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "Notice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notice_publishedAt_idx" ON "Notice"("publishedAt");

-- Primeiros avisos: regras que o portal já aplica. O intervalo só define a ordem.
INSERT INTO "Notice" ("id", "title", "description", "author", "publishedAt") VALUES
  ('regra-antecedencia', 'Peça com 7 dias de antecedência', 'O calendário só libera datas a partir de uma semana. Fins de semana e feriados nacionais não têm reserva.', 'Portal de Reservas', CURRENT_TIMESTAMP),
  ('regra-software', 'Software novo pede 10 dias', 'Se o programa ainda não está nos laboratórios, escolha "Outros" e informe o link e a licença para a instalação.', 'Portal de Reservas', CURRENT_TIMESTAMP - INTERVAL '1 second'),
  ('regra-roteiro', 'Roteiro em PDF no Multidisciplinar', 'Anexe o passo a passo da aula, com até 4 MB. Sem o arquivo, o pedido não é enviado.', 'Portal de Reservas', CURRENT_TIMESTAMP - INTERVAL '2 seconds'),
  ('regra-laboratorio', 'Um pedido por laboratório de informática', 'Cada laboratório de informática aceita uma reserva por dia. Os ocupados aparecem como "Já reservado".', 'Portal de Reservas', CURRENT_TIMESTAMP - INTERVAL '3 seconds'),
  ('regra-resposta', 'Resposta em até 72 horas', 'Acompanhe o andamento em Solicitações. O código do pedido ajuda a localizar a reserva.', 'Portal de Reservas', CURRENT_TIMESTAMP - INTERVAL '4 seconds');
