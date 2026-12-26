import type { Reservation } from '@/domain/reservations/reservation.types'
import type { PdfGenerator } from '@/server/ports/pdf-generator.port'
import PDFDocument from 'pdfkit'
import { getReservationRows } from '@/domain/reservations/reservation-rows'
import { STATUS_LABELS } from '@/domain/reservations/reservation-status.constants'
import { formatDateTime } from '@/lib/format'

type Document = typeof PDFDocument.prototype

const MARGIN = 56
const FOOTER_HEIGHT = 40
const LABEL_WIDTH = 170
const COLUMN_GAP = 16
const ROW_PADDING = 9
const INK = '#17191c'
const MUTED = '#5d646d'
const LINE = '#dfe2e6'
const BRAND = '#365a9d'
const STATUS_COLORS = {
  [STATUS_LABELS.CONFIRMADO]: '#166534',
  [STATUS_LABELS.NEGADO]: '#b91c1c',
  [STATUS_LABELS.AGUARDANDO_CONFIRMACAO]: '#854d0e',
}
const BLADE =
  'M111 201 190 94Q215 62 251 62C325 62 390 104 432 175L387 200C356 152 316 130 270 128L217 216Q205 237 185 231Z'
const BLADES: [rotation: number, opacity: number][] = [
  [120, 0.6],
  [240, 0.4],
  [0, 1],
]

export const toPrintable = (text: string) =>
  text
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[^\n\x20-\x7e\xa0-\xff–—‘’“”•…€]/gu, '')

function drawBrand(doc: Document) {
  doc
    .save()
    .translate(MARGIN, MARGIN - 4)
    .scale(22 / 512)
  BLADES.forEach(([rotation, opacity]) =>
    doc
      .save()
      .rotate(rotation, { origin: [256, 256] })
      .path(BLADE)
      .fillOpacity(opacity)
      .fill(BRAND)
      .restore(),
  )
  doc.restore()
  doc
    .fillOpacity(1)
    .font('Helvetica-Bold')
    .fontSize(13)
    .fillColor(INK)
    .text('SpaceFlow', MARGIN + 29, MARGIN + 1)
}

function drawRow(doc: Document, label: string, value: string) {
  const { left, right, bottom } = {
    left: MARGIN,
    right: doc.page.width - MARGIN,
    bottom: doc.page.height - MARGIN - FOOTER_HEIGHT,
  }
  const valueLeft = left + LABEL_WIDTH + COLUMN_GAP
  const width = right - valueLeft
  doc.fontSize(10.5)
  const height = Math.max(
    doc.font('Helvetica').heightOfString(label, { width: LABEL_WIDTH }),
    doc.font('Helvetica-Bold').heightOfString(value, { width }),
  )
  const fitsOnPage = height < bottom - MARGIN
  if (doc.y + height + ROW_PADDING * 2 > bottom && fitsOnPage) doc.addPage()

  const top = doc.y + ROW_PADDING
  const { page } = doc
  doc
    .font('Helvetica')
    .fillColor(MUTED)
    .text(label, left, top, { width: LABEL_WIDTH })
  const labelBottom = doc.y
  doc
    .font('Helvetica-Bold')
    .fillColor(INK)
    .text(value, valueLeft, top, { width })
  const end =
    (doc.page === page ? Math.max(doc.y, labelBottom) : doc.y) + ROW_PADDING
  doc
    .moveTo(left, end)
    .lineTo(right, end)
    .lineWidth(0.5)
    .strokeColor(LINE)
    .stroke()
  doc.x = left
  doc.y = end
}

function drawReservation(doc: Document, reservation: Reservation) {
  const { form, token, status } = reservation
  const width = doc.page.width - MARGIN * 2
  drawBrand(doc)
  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .fillColor(INK)
    .text(toPrintable(form.nome), MARGIN, MARGIN + 48, { width })
  doc
    .moveDown(0.3)
    .font('Helvetica')
    .fontSize(11)
    .fillColor(MUTED)
    .text(`${token}   `, { continued: true })
  doc.font('Helvetica-Bold').fillColor(STATUS_COLORS[status]).text(status)
  doc.y += 14
  doc
    .moveTo(MARGIN, doc.y)
    .lineTo(MARGIN + width, doc.y)
    .lineWidth(0.5)
    .strokeColor(LINE)
    .stroke()
  getReservationRows(reservation).forEach(([label, value]) =>
    drawRow(doc, toPrintable(label), toPrintable(value) || '-'),
  )
}

function drawFooters(doc: Document, author: string) {
  const { count } = doc.bufferedPageRange()
  const generated = toPrintable(
    `Gerado em ${formatDateTime(new Date())} por ${author}`,
  )
  for (let index = 0; index < count; index += 1) {
    doc.switchToPage(index)
    doc.page.margins.bottom = 0
    const options = { width: doc.page.width - MARGIN * 2, lineBreak: false }
    const top = doc.page.height - MARGIN + 8
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor(MUTED)
      .text(generated, MARGIN, top, options)
    doc.text(`Página ${index + 1} de ${count}`, MARGIN, top, {
      ...options,
      align: 'right',
    })
  }
}

export const createReservationsPdf: PdfGenerator = (reservations, { author }) =>
  new Promise((resolve, reject) => {
    const margins = {
      top: MARGIN,
      left: MARGIN,
      right: MARGIN,
      bottom: MARGIN + FOOTER_HEIGHT,
    }
    const doc = new PDFDocument({
      size: 'A4',
      margins,
      autoFirstPage: false,
      bufferPages: true,
      info: { Title: 'Pedidos do SpaceFlow', Author: 'SpaceFlow' },
    })
    const chunks: Buffer[] = []
    doc.on('data', (chunk: Buffer) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
    reservations.forEach((reservation) => {
      doc.addPage()
      drawReservation(doc, reservation)
    })
    drawFooters(doc, author)
    doc.end()
  })
