import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Mic, Printer, Video } from 'lucide-react'
import type { AdventCalendar, DoorContent } from '../types/advent'
import { formatDoorDateLabel, isDoorFilled, isDoorUnlocked } from '../types/advent'
import { THEMES } from '../data/themes'
import { BRAND } from '../config/brand'
import * as repo from '../services/repository'
import { useResolvedMediaUrl } from '../services/mediaDb'
import { WrapperArt } from '../components/WrapperArt'
import { VoucherTicket } from '../components/VoucherTicket'
import { QrCodeImage } from '../components/QrCodeImage'

function KeepsakeDayCard({
  calendar,
  door,
  shareUrl,
}: {
  calendar: AdventCalendar
  door: DoorContent
  shareUrl: string
}) {
  const photoSrc = useResolvedMediaUrl(door.photo?.url)
  const audioSrc = useResolvedMediaUrl(door.audio?.url)
  const videoSrc = useResolvedMediaUrl(door.video?.url)
  const audioQrTarget = door.audio?.url?.startsWith('http') ? door.audio.url : shareUrl
  const videoQrTarget = door.videoUrl?.trim() || (door.video?.url?.startsWith('http') ? door.video.url : shareUrl)

  return (
    <article className="print-avoid-break rounded-[22px] border border-[#ebd9c5] bg-[#fffdf8] p-6 shadow-xs">
      <header className="flex items-baseline gap-3">
        <span className="font-serif-display text-3xl font-medium text-[#b3122e]">{door.day}</span>
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9a7846]">
          {formatDoorDateLabel(calendar, door.day)}
        </span>
      </header>

      <div className="mt-4 space-y-4">
        {door.message?.trim() && (
          <p className="font-serif-display whitespace-pre-line text-lg leading-relaxed text-[#2a1014]">
            {door.message}
          </p>
        )}

        {photoSrc && (
          <img
            src={photoSrc}
            alt={`Recuerdo día ${door.day}`}
            className="max-h-[420px] w-full rounded-2xl object-cover"
          />
        )}

        {door.voucher?.title?.trim() && <VoucherTicket voucher={door.voucher} senderName={calendar.senderName} />}

        {/* Voice Note with QR code for printed PDF */}
        {door.audio?.url && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4 sm:flex-row sm:items-center">
            <div className="flex-1 space-y-2">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-[#2a1014]">
                <Mic className="h-4 w-4 text-[#b3122e]" /> Un mensaje de voz de {calendar.senderName}
              </p>
              <p className="text-xs text-[#7d625b]">Escanéalo en el PDF impreso para volver a escucharlo</p>
              {audioSrc && <audio controls src={audioSrc} className="no-print w-full" />}
            </div>
            <div className="shrink-0 rounded-xl bg-white p-2 shadow-xs">
              <QrCodeImage value={audioQrTarget} size={76} alt="QR nota de voz" />
            </div>
          </div>
        )}

        {/* Video with QR code for printed PDF */}
        {(door.video?.url || door.videoUrl?.trim()) && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4 sm:flex-row sm:items-center">
            <div className="flex-1 space-y-2">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-[#2a1014]">
                <Video className="h-4 w-4 text-[#b3122e]" /> Recuerdo en vídeo
              </p>
              <p className="text-xs text-[#7d625b]">Escanéalo en el PDF impreso para verlo</p>
              {videoSrc && <video controls src={videoSrc} className="no-print max-h-56 w-full rounded-xl bg-black" />}
            </div>
            <div className="shrink-0 rounded-xl bg-white p-2 shadow-xs">
              <QrCodeImage value={videoQrTarget} size={76} alt="QR vídeo" />
            </div>
          </div>
        )}

        {/* Link / Spotify with QR code */}
        {door.link?.url?.trim() && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4 sm:flex-row sm:items-center">
            <div>
              <a
                href={door.link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#2a1014] underline decoration-[#b3122e]/40 underline-offset-4 hover:text-[#b3122e]"
              >
                {door.link.label?.trim() || (door.link.kind === 'spotify' ? 'Canción en Spotify' : 'Abrir enlace')}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <p className="mt-1 text-xs text-[#7d625b]">Escanéalo para abrirlo desde papel</p>
            </div>
            <div className="shrink-0 rounded-xl bg-white p-2 shadow-xs">
              <QrCodeImage value={door.link.url} size={76} alt="QR enlace" />
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export function KeepsakePdfPage({ previewMode = false }: { previewMode?: boolean }) {
  const { id, slug } = useParams<{ id?: string; slug?: string }>()
  const [calendar, setCalendar] = useState<AdventCalendar | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const fetcher = previewMode && id ? repo.getCalendarById(id) : slug ? repo.getCalendarBySlug(slug) : Promise.resolve(null)
    fetcher
      .then((cal) => {
        if (!mounted) return
        setCalendar(cal)
        if (cal) document.title = `Nuestro Adviento · ${cal.recipientName}`
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [id, slug, previewMode])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf6ef] text-sm font-semibold text-[#7d625b]">
        Montando tu recuerdo en PDF...
      </div>
    )
  }

  if (!calendar) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fbf6ef] px-5 text-center text-[#2a1014]">
        <h1 className="font-serif-display text-3xl">Calendario no encontrado</h1>
        <Link to="/" className="mt-4 rounded-xl bg-[#b3122e] px-5 py-2.5 text-sm font-bold text-white">
          Ir al inicio
        </Link>
      </div>
    )
  }

  const theme = THEMES[calendar.theme] ?? THEMES.burgundy
  const backUrl = previewMode ? `/e/${calendar.id}/vista` : `/c/${calendar.shareSlug}`
  const shareUrl = `${window.location.origin}/c/${calendar.shareSlug}`

  const visibleDoors: DoorContent[] = []
  let msgCount = 0
  let photoCount = 0
  let audioCount = 0
  let videoCount = 0
  let voucherCount = 0

  for (let d = 1; d <= 24; d++) {
    const door = calendar.doors[d]
    const unlocked = previewMode || isDoorUnlocked(calendar, d).unlocked
    if (door && isDoorFilled(door) && unlocked) {
      visibleDoors.push(door)
      if (door.message.trim()) msgCount++
      if (door.photo?.url) photoCount++
      if (door.audio?.url) audioCount++
      if (door.video?.url || door.videoUrl?.trim()) videoCount++
      if (door.voucher?.title?.trim()) voucherCount++
    }
  }

  const statParts = [
    msgCount ? `${msgCount} ${msgCount === 1 ? 'mensaje' : 'mensajes'}` : null,
    photoCount ? `${photoCount} ${photoCount === 1 ? 'foto' : 'fotos'}` : null,
    audioCount ? `${audioCount} ${audioCount === 1 ? 'audio' : 'audios'}` : null,
    videoCount ? `${videoCount} ${videoCount === 1 ? 'vídeo' : 'vídeos'}` : null,
    voucherCount ? `${voucherCount} ${voucherCount === 1 ? 'vale' : 'vales'}` : null,
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#fbf6ef] pb-16 text-[#2a1014]">
      {/* Toolbar (hidden when printing) */}
      <header className="no-print sticky top-0 z-20 border-b border-[#eadbcc] bg-[#fbf6ef]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3.5">
          <Link to={backUrl} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5f423e] hover:text-[#2a1014]">
            <ArrowLeft className="h-4 w-4" /> Volver
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#b3122e] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#8f1028]"
          >
            <Printer className="h-4 w-4" /> Guardar en PDF
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 pt-6">
        {/* Album Cover Card */}
        <section
          className="print-avoid-break rounded-[26px] px-6 py-10 text-center shadow-lg"
          style={{ background: theme.bgDarkRadial, color: theme.textOnDark }}
        >
          <div className="mx-auto flex justify-center">
            <WrapperArt
              wrapper={calendar.wrapper}
              recipientName={calendar.recipientName}
              accent={theme.accent}
              gold={theme.gold}
              className="h-28 w-28"
            />
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: theme.gold }}>
            Nuestro Adviento · {calendar.year}
          </p>
          <h1 className="font-serif-display mt-1 text-5xl">
            <span className="italic opacity-90">Para</span> {calendar.recipientName}
          </h1>
          <p className="mt-2 text-sm opacity-85">24 días, 24 sorpresas de {calendar.senderName}</p>
          {statParts.length > 0 && (
            <div className="mt-4 inline-block rounded-full border border-white/25 bg-black/15 px-4 py-1.5 text-xs font-semibold">
              {statParts.join(' · ')}
            </div>
          )}
        </section>

        {/* Chronological Day Cards */}
        {visibleDoors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dfd0be] bg-white p-10 text-center">
            <p className="font-serif-display text-xl text-[#5f423e]">Todavía no hay puertas desbloqueadas con recuerdos</p>
            <p className="mt-1.5 text-sm text-[#7d625b]">
              Conforme se abran las puertas de diciembre irán apareciendo aquí para imprimirlas en PDF.
            </p>
          </div>
        ) : (
          visibleDoors.map((door) => (
            <KeepsakeDayCard key={door.day} calendar={calendar} door={door} shareUrl={shareUrl} />
          ))
        )}

        {/* Closing signature */}
        <footer className="py-6 text-center">
          <p className="font-serif-display text-xl italic text-[#5f423e]">
            Con todo mi cariño, {calendar.senderName}
          </p>
          <div className="mt-3 flex flex-col items-center gap-1">
            <img src={BRAND.logoUrl} alt="Tu Punto Shop" className="h-5 w-auto opacity-75" />
            <p className="text-xs text-[#9b8479]">Experiencia Digital · tupuntoshop.com.co</p>
          </div>
        </footer>
      </main>
    </div>
  )
}
