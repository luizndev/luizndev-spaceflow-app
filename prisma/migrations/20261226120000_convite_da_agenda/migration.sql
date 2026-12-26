CREATE TYPE "CalendarEventStatus" AS ENUM ('PENDENTE', 'CRIADO', 'FALHOU');

ALTER TABLE "PortalSettings"
    ADD COLUMN "isInviteActive" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "inviteTitle" TEXT,
    ADD COLUMN "inviteDescription" TEXT;

CREATE TABLE "CalendarEvent" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT NOT NULL,
    "externalId" TEXT,
    "status" "CalendarEventStatus" NOT NULL DEFAULT 'PENDENTE',
    "error" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CalendarEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CalendarEvent_reservationId_key" ON "CalendarEvent"("reservationId");

ALTER TABLE "CalendarEvent" ADD CONSTRAINT "CalendarEvent_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
