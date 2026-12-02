import { useState } from 'react'
import { Check, Copy, Lock, Printer, Share2, X } from 'lucide-react'
import type { AdventCalendar } from '../types/advent'
import { THEMES } from '../data/themes'
import { BRAND } from '../config/brand'
import { QrCodeImage } from './QrCodeImage'
import { WrapperArt } from './WrapperArt'

interface ShareModalProps {
  calendar: AdventCalendar
  storageMode: 'supabase' | 'local'
  onUpdatePin: (pin: string | null) => Promise<void>
  onClose: () => void
}

export function ShareModal({ calendar, storageMode, onUpdatePin, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false)
  const [pinInput, setPinInput] = useState(calendar.pinCode || '')
  const [savingPin, setSavingPin] = useState(false)
  const [showQrCard, setShowQrCard] = useState(false)
  const theme = THEMES[calendar.theme] ?? THEMES.burgundy

  const shareUrl = `${window.location.origin}/c/${calendar.shareSlug}`
  const whatsappText = encodeURIComponent(
    `He preparado un calendario de Adviento digital para ti, ${calendar.recipientName} ✨🎄 Ábrelo aquí: ${shareUrl}${
      calendar.pinCode ? ` (PIN: ${calendar.pinCode})` : ''
    }`,
  )
  const whatsappUrl = `https://wa.me/?text=${whatsappText}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback select
    }
  }

  const handleSavePin = async () => {
    setSavingPin(true)
    try {
      const cleaned = pinInput.replace(/\D/g, '').slice(0, 6)
      await onUpdatePin(cleaned || null)
      setPinInput(cleaned)
    } finally {
      setSavingPin(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Compartir calendario"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="animate-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#fffdf8] p-6 text-[#2a1014] shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#b07d3a]">
              Listo para regalar · Tu Punto Shop
            </p>
            <h2 className="font-serif-display mt-0.5 text-2xl font-medium">
              Comparte el calendario de {calendar.recipientName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f3e9de] text-[#5f423e] hover:bg-[#e7d7c5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {storageMode === 'local' && (
          <div className="mt-4 rounded-xl border border-[#e6c27a] bg-[#fff8e8] p-3.5 text-xs leading-relaxed text-[#6b4914]">
            <strong>Modo local activo:</strong> este enlace funciona ahora mismo en este navegador. Cuando conectes tu
            proyecto gratuito de <strong>Supabase</strong> en tu subdominio de Hostinger, el enlace funcionará desde
            cualquier móvil del mundo.
          </div>
        )}

        {/* Private Link Box */}
        <div className="mt-5">
          <label className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">Enlace privado</label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full rounded-xl border border-[#e5d7c7] bg-[#fbf6ef] px-3.5 py-2.5 text-sm font-medium text-[#2a1014]"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#b3122e] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#8f1028]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

        {/* Share actions */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1f9e58] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#178246]"
          >
            <Share2 className="h-4 w-4" />
            Enviar por WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setShowQrCard((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfcfc0] bg-[#f8f1e9] px-4 py-3 text-sm font-bold text-[#2a1014] transition hover:bg-[#efe4d6]"
          >
            <Printer className="h-4 w-4" />
            {showQrCard ? 'Ocultar tarjeta QR' : 'Tarjeta regalo con QR'}
          </button>
        </div>

        {/* Printable QR Gift Card (Free!) */}
        {showQrCard && (
          <div className="mt-5 space-y-3">
            <div
              className="overflow-hidden rounded-2xl p-6 text-center shadow-md"
              style={{ background: theme.bgDarkRadial, color: theme.textOnDark }}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: theme.gold }}>
                Calendario de Adviento · {calendar.year}
              </p>
              <div className="mx-auto my-3 flex justify-center">
                <WrapperArt
                  wrapper={calendar.wrapper}
                  recipientName={calendar.recipientName}
                  accent={theme.accent}
                  gold={theme.gold}
                  className="h-24 w-24"
                />
              </div>
              <h3 className="font-serif-display text-3xl">
                <span className="italic opacity-90">Para</span> {calendar.recipientName}
              </h3>
              <p className="mt-1 text-sm opacity-80">De parte de {calendar.senderName}</p>
              <div className="mx-auto mt-4 inline-flex flex-col items-center rounded-2xl bg-white p-3.5 text-[#2a1014] shadow-lg">
                <QrCodeImage value={shareUrl} size={140} />
                <span className="mt-2 text-[11px] font-bold uppercase tracking-wider text-[#7d625b]">
                  Escanea para abrir tu regalo
                </span>
              </div>
              <div className="mt-4 flex justify-center">
                <img src={BRAND.logoUrl} alt="Tu Punto Shop" className="h-5 w-auto opacity-85 brightness-0 invert" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full rounded-xl bg-[#2a1014] py-2.5 text-sm font-bold text-white hover:bg-black"
            >
              Imprimir o guardar tarjeta QR en PDF
            </button>
          </div>
        )}

        {/* Optional PIN lock */}
        <div className="mt-5 rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7d625b]">
            <Lock className="h-3.5 w-3.5" /> Protección opcional con PIN
          </div>
          <p className="mt-1 text-xs text-[#6b4b45]">
            Si quieres privacidad extra, pon un código numérico que {calendar.recipientName} deberá introducir antes de
            abrir el envoltorio.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Ej. 2412 (vacío = sin PIN)"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2 text-sm text-[#2a1014]"
            />
            <button
              type="button"
              disabled={savingPin}
              onClick={handleSavePin}
              className="shrink-0 rounded-xl bg-[#2a1014] px-4 py-2 text-xs font-bold text-white hover:bg-black disabled:opacity-50"
            >
              {savingPin ? 'Guardando...' : 'Guardar PIN'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
