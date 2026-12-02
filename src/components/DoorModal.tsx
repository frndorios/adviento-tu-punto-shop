import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, Music, Sparkles, Volume2, X } from 'lucide-react'
import type { AdventCalendar, DoorContent } from '../types/advent'
import { formatDoorShortDate, isDoorFilled } from '../types/advent'
import { THEMES } from '../data/themes'
import { useResolvedMediaUrl } from '../services/mediaDb'
import { parseSpotifyEmbedUrl, parseVideoEmbedUrl } from '../services/embedHelpers'
import { VoucherTicket } from './VoucherTicket'

interface DoorModalProps {
  calendar: AdventCalendar
  day: number
  onClose: () => void
  onNavigateDay?: (nextDay: number) => void
  canNavigateTo?: (targetDay: number) => boolean
}

export function DoorModal({ calendar, day, onClose, onNavigateDay, canNavigateTo }: DoorModalProps) {
  const door: DoorContent = calendar.doors[day] ?? { day, message: '' }
  const theme = THEMES[calendar.theme] ?? THEMES.burgundy
  const photoSrc = useResolvedMediaUrl(door.photo?.url)
  const audioSrc = useResolvedMediaUrl(door.audio?.url)
  const videoSrc = useResolvedMediaUrl(door.video?.url)
  const [zoomPhoto, setZoomPhoto] = useState(false)

  const spotifyEmbed = door.link?.url ? parseSpotifyEmbedUrl(door.link.url) : null
  const videoEmbed = door.videoUrl ? parseVideoEmbedUrl(door.videoUrl) : null
  const filled = isDoorFilled(door)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomPhoto) setZoomPhoto(false)
        else onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, zoomPhoto])

  const prevDay = day > 1 && (!canNavigateTo || canNavigateTo(day - 1)) ? day - 1 : null
  const nextDay = day < 24 && (!canNavigateTo || canNavigateTo(day + 1)) ? day + 1 : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Puerta ${day}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="animate-modal-in relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#fffdf8] p-5 text-[#2a1014] shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-sm"
              style={{ backgroundColor: day === 24 ? '#c49a3c' : theme.accent }}
            >
              {day === 24 ? <Sparkles className="h-6 w-6" /> : day}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b07d3a]">
                {day === 24 ? 'Puerta 24 · La estrella' : `Puerta ${day}`}
              </p>
              <h2 className="font-serif-display text-xl font-medium text-[#2a1014] sm:text-2xl">
                {formatDoorShortDate(calendar, day)}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar puerta"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3e9de] text-[#5f423e] transition hover:bg-[#e8d9c8] hover:text-[#2a1014]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="mt-5 space-y-5">
          {!filled && (
            <div className="rounded-2xl border border-dashed border-[#e4d4c2] bg-[#fbf6ef] px-5 py-8 text-center">
              <p className="font-serif-display text-lg text-[#5f423e]">Esta puerta aún está esperando su sorpresa</p>
              <p className="mt-1 text-sm text-[#7d625b]">
                {calendar.senderName} todavía puede rellenarla desde el editor antes de su fecha.
              </p>
            </div>
          )}

          {/* Photo */}
          {photoSrc && (
            <div className="group relative overflow-hidden rounded-2xl bg-[#f5ece0]">
              <img
                src={photoSrc}
                alt={`Recuerdo de la puerta ${day}`}
                className="max-h-[420px] w-full cursor-zoom-in object-cover transition duration-300 group-hover:scale-[1.01]"
                onClick={() => setZoomPhoto(true)}
              />
              <button
                type="button"
                onClick={() => setZoomPhoto(true)}
                aria-label="Ampliar foto"
                className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/75"
              >
                <Maximize2 className="h-3.5 w-3.5" /> Ampliar
              </button>
            </div>
          )}

          {/* Uploaded Video */}
          {videoSrc && (
            <div className="overflow-hidden rounded-2xl bg-black shadow-sm">
              <video controls playsInline src={videoSrc} className="max-h-[380px] w-full" />
            </div>
          )}

          {/* Embedded YouTube / Vimeo video */}
          {videoEmbed && (
            <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-sm">
              <iframe
                src={videoEmbed.embedUrl}
                title={`Vídeo de la puerta ${day}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {/* Written Message */}
          {door.message?.trim() && (
            <p className="font-serif-display whitespace-pre-line text-lg leading-relaxed text-[#2a1014] sm:text-[19px]">
              {door.message}
            </p>
          )}

          {/* Voice Note */}
          {audioSrc && (
            <div className="rounded-2xl border border-[#ecdfd2] bg-[#f8f1e9] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#5f423e]">
                <Volume2 className="h-4 w-4 text-[#b3122e]" />
                <span>Un mensaje de voz de {calendar.senderName}</span>
              </div>
              <audio controls src={audioSrc} className="w-full" />
            </div>
          )}

          {/* Voucher / Coupon */}
          {door.voucher?.title?.trim() && (
            <VoucherTicket
              voucher={door.voucher}
              senderName={calendar.senderName}
              shareable={{
                day,
                dateLabel: formatDoorShortDate(calendar, day),
                recipientName: calendar.recipientName,
                themeId: calendar.theme,
              }}
            />
          )}

          {/* Spotify embed or External Link */}
          {door.link?.url?.trim() && (
            <div className="space-y-2.5">
              {spotifyEmbed && (
                <iframe
                  src={spotifyEmbed}
                  width="100%"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="rounded-2xl shadow-sm"
                  title="Reproductor de Spotify"
                />
              )}
              <a
                href={door.link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-2xl bg-[#2a1014] px-5 py-3.5 text-sm font-bold text-[#fbf3e8] transition hover:bg-[#41171e]"
              >
                <span className="inline-flex items-center gap-2">
                  {spotifyEmbed && <Music className="h-4 w-4 text-[#1ed760]" />}
                  {door.link.label?.trim() || (spotifyEmbed ? 'Abrir en Spotify' : 'Abrir enlace')}
                </span>
                <ExternalLink className="h-4 w-4 opacity-80" />
              </a>
            </div>
          )}

          {/* Signature */}
          <p className="font-serif-display pt-1 text-right text-base italic text-[#7d625b]">
            Con cariño, {calendar.senderName}
          </p>
        </div>

        {/* Footer nav between unlocked doors */}
        {onNavigateDay && (prevDay || nextDay) && (
          <div className="mt-6 flex items-center justify-between border-t border-[#efe4d7] pt-4">
            {prevDay ? (
              <button
                type="button"
                onClick={() => onNavigateDay(prevDay)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#5f423e] transition hover:bg-[#f3e9de]"
              >
                <ChevronLeft className="h-4 w-4" /> Puerta {prevDay}
              </button>
            ) : (
              <span />
            )}
            {nextDay ? (
              <button
                type="button"
                onClick={() => onNavigateDay(nextDay)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#5f423e] transition hover:bg-[#f3e9de]"
              >
                Puerta {nextDay} <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox for Photo */}
      {zoomPhoto && photoSrc && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setZoomPhoto(false)}
        >
          <button
            type="button"
            onClick={() => setZoomPhoto(false)}
            aria-label="Cerrar imagen ampliada"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img src={photoSrc} alt={`Puerta ${day}`} className="max-h-[92vh] max-w-[94vw] rounded-xl object-contain" />
        </div>
      )}
    </div>
  )
}
