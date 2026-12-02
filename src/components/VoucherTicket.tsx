import { useState } from 'react'
import { Check, Download, MessageCircle } from 'lucide-react'
import type { ThemeId, VoucherContent } from '../types/advent'
import { generateVoucherPng, triggerBlobDownload } from '../services/voucherImage'

interface VoucherTicketProps {
  voucher: VoucherContent
  senderName: string
  compact?: boolean
  /** Enable download PNG + WhatsApp redeem actions (used inside opened DoorModal) */
  shareable?: {
    day: number
    dateLabel: string
    recipientName: string
    themeId: ThemeId
  }
}

export function VoucherTicket({ voucher, senderName, compact = false, shareable }: VoucherTicketProps) {
  const [busy, setBusy] = useState<'download' | 'whatsapp' | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const buildFileName = () => {
    const cleanRecipient = (shareable?.recipientName || 'regalo')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    return `vale-dia-${shareable?.day ?? 1}-${cleanRecipient || 'adviento'}.png`
  }

  const handleDownload = async () => {
    if (!shareable) return
    setBusy('download')
    setFeedback(null)
    try {
      const blob = await generateVoucherPng({
        voucher,
        day: shareable.day,
        dateLabel: shareable.dateLabel,
        recipientName: shareable.recipientName,
        senderName,
        themeId: shareable.themeId,
      })
      triggerBlobDownload(blob, buildFileName())
      setFeedback('¡Vale descargado como imagen!')
      window.setTimeout(() => setFeedback(null), 2600)
    } finally {
      setBusy(null)
    }
  }

  const handleShareWhatsApp = async () => {
    if (!shareable) return
    setBusy('whatsapp')
    setFeedback(null)
    try {
      const blob = await generateVoucherPng({
        voucher,
        day: shareable.day,
        dateLabel: shareable.dateLabel,
        recipientName: shareable.recipientName,
        senderName,
        themeId: shareable.themeId,
      })
      const fileName = buildFileName()
      const file = new File([blob], fileName, { type: 'image/png' })
      const messageText = `🎟️ ¡Quiero canjear mi vale de la Puerta ${shareable.day}!\n\n✨ VALE POR: ${voucher.title}\n💛 Firmado: ${senderName}\n\n¿Cuándo lo hacemos realidad?`

      // Mobile browsers (iOS Safari / Android Chrome): share the actual PNG image directly to WhatsApp!
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `Vale · Puerta ${shareable.day}`,
            text: messageText,
          })
          return
        } catch (err) {
          // User cancelled native share sheet -> do not fallback
          if (err instanceof Error && err.name === 'AbortError') return
        }
      }

      // Desktop fallback: download the voucher PNG + open WhatsApp with the redeem message
      triggerBlobDownload(blob, fileName)
      const waUrl = `https://wa.me/?text=${encodeURIComponent(messageText)}`
      window.open(waUrl, '_blank', 'noopener,noreferrer')
      setFeedback('Imagen guardada y WhatsApp abierto para enviarla')
      window.setTimeout(() => setFeedback(null), 3500)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-2.5">
      <div
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed border-[#b8893d] bg-gradient-to-br from-[#fff7dc] via-[#fcecc2] to-[#f7dea0] text-center shadow-sm ${
          compact ? 'px-4 py-3' : 'px-6 py-6 sm:px-8 sm:py-7'
        }`}
      >
        {/* Decorative ticket punch-outs */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-r-2 border-dashed border-[#b8893d] bg-[#fffdf8]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-l-2 border-dashed border-[#b8893d] bg-[#fffdf8]"
        />

        <p
          className={`font-bold uppercase tracking-[0.18em] text-[#9b1028] ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
        >
          Vale por
        </p>
        <p
          className={`font-serif-display mt-1.5 font-medium text-[#2a1014] ${
            compact ? 'text-base leading-snug' : 'text-2xl sm:text-[28px] leading-snug'
          }`}
        >
          {voucher.title}
        </p>
        <p className={`mt-2 text-[#7a5a2c] ${compact ? 'text-[11px]' : 'text-xs sm:text-sm'}`}>
          {voucher.subtitle?.trim() || 'Canjeable cuando tú quieras'} · Firmado: {senderName}
        </p>
      </div>

      {/* Recipient actions: Download beautiful PNG or Redeem via WhatsApp */}
      {shareable && (
        <div className="no-print space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e3d4c3] bg-[#f8f1e9] px-4 py-2.5 text-xs font-extrabold text-[#2a1014] transition hover:bg-[#efe3d3] disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-[#8f1028]" />
              {busy === 'download' ? 'Generando imagen...' : 'Descargar vale (PNG)'}
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleShareWhatsApp}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1f9e58] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#178246] disabled:opacity-50"
            >
              <MessageCircle className="h-4 w-4" />
              {busy === 'whatsapp' ? 'Preparando...' : 'Canjear por WhatsApp'}
            </button>
          </div>

          {feedback && (
            <p className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-[#1f5a43]">
              <Check className="h-3.5 w-3.5" /> {feedback}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
