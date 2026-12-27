-- Vazio: começa agora e não tem fim. Os comunicados que já existem continuam no ar.
ALTER TABLE "Announcement" ADD COLUMN "startsOn" TEXT NOT NULL DEFAULT '', ADD COLUMN "endsOn" TEXT NOT NULL DEFAULT '';

-- Agora também guarda GIF e vídeo. Só muda o nome: nenhuma imagem se perde.
ALTER TABLE "AnnouncementImage" RENAME TO "AnnouncementMedia";
ALTER TABLE "AnnouncementMedia" RENAME CONSTRAINT "AnnouncementImage_pkey" TO "AnnouncementMedia_pkey";
ALTER TABLE "AnnouncementMedia" RENAME CONSTRAINT "AnnouncementImage_announcementId_fkey" TO "AnnouncementMedia_announcementId_fkey";
