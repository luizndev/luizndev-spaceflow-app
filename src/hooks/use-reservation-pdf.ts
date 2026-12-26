import { getErrorMessage } from '@/utils/errors'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  getPdfName,
  MAX_EXPORTED,
} from '@/modules/reservations/reservation-export'
import { getToday } from '@/modules/reservations/reservation-dates'
import { fetchReservationsPdf } from '@/services/reservation.service'

const KEEP_FILE_FOR = 60_000

type PdfAction = 'baixar' | 'imprimir'

function download(url: string, name: string) {
  const link = Object.assign(document.createElement('a'), {
    href: url,
    download: name,
  })
  link.click()
}

function print(url: string) {
  document.getElementById('impressao')?.remove()
  const frame = Object.assign(document.createElement('iframe'), {
    id: 'impressao',
    src: url,
    title: 'Impressão',
  })
  Object.assign(frame.style, {
    position: 'fixed',
    right: '0',
    bottom: '0',
    width: '1px',
    height: '1px',
    border: '0',
    opacity: '0',
  })
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.onload = () => {
    try {
      frame.contentWindow?.focus()
      frame.contentWindow?.print()
    } catch {
      window.open(url, '_blank')
    }
  }
  document.body.append(frame)
}

export function useReservationPdf(tokens: string[]) {
  const [pending, setPending] = useState<PdfAction | null>(null)

  async function run(action: PdfAction, handleFile: (url: string) => void) {
    if (tokens.length > MAX_EXPORTED) {
      toast.error(`Escolha até ${MAX_EXPORTED} pedidos por vez`)
      return
    }
    setPending(action)
    try {
      const url = URL.createObjectURL(await fetchReservationsPdf(tokens))
      handleFile(url)
      setTimeout(
        () => URL.revokeObjectURL(url),
        action === 'baixar' ? KEEP_FILE_FOR : KEEP_FILE_FOR * 10,
      )
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setPending(null)
    }
  }

  return {
    pending,
    download: () =>
      run('baixar', (url) => download(url, getPdfName(tokens, getToday()))),
    print: () => run('imprimir', print),
  }
}
