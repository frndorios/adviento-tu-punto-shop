import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Eye,
  Image as ImageIcon,
  Link2,
  Mic,
  Share2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Upload,
  Video,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { DAILY_PROMPTS, THEMES } from '../data/themes'
import {
  countFilledDoors,
  createEmptyDoor,
  formatDoorDateLabel,
  isDoorFilled,
  type AdventCalendar,
  type DoorContent,
} from '../types/advent'
import * as repo from '../services/repository'
import { compressImage, compressVideo, formatBytes } from '../services/mediaCompressor'
import { useResolvedMediaUrl } from '../services/mediaDb'
import { detectLinkKind, normalizeUrl, parseSpotifyEmbedUrl, parseVideoEmbedUrl } from '../services/embedHelpers'
import { VoiceRecorder } from '../components/VoiceRecorder'
import { VoucherTicket } from '../components/VoucherTicket'
import { ShareModal } from '../components/ShareModal'
import { CalendarSettingsModal } from '../components/CalendarSettingsModal'

type AttachmentPanel = 'photo' | 'audio' | 'video' | 'link' | 'voucher' | null

export function EditorPage() {
  const { id } = useParams<{ id: string }>()
  const { user, loading: authLoading, storageMode } = useAuth()
  const navigate = useNavigate()

  const [calendar, setCalendar] = useState<AdventCalendar | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [activeDay, setActiveDay] = useState(1)
  const [openPanel, setOpenPanel] = useState<AttachmentPanel>(null)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved')
  const [uploadingKind, setUploadingKind] = useState<'photo' | 'audio' | 'video' | null>(null)
  const [uploadProgress, setUploadProgress] = useState<{ percent: number; stage: string } | null>(null)
  const [optimizationNote, setOptimizationNote] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [showShare, setShowShare] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const saveTimerRef = useRef<number | null>(null)
  const latestCalendarRef = useRef<AdventCalendar | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { state: { from: `/e/${id}` }, replace: true })
    }
  }, [authLoading, user, id, navigate])

  useEffect(() => {
    if (!id || !user) return
    let mounted = true
    setLoading(true)
    repo
      .getCalendarById(id)
      .then((cal) => {
        if (!mounted) return
        if (!cal || cal.ownerId !== user.id) {
          setNotFound(true)
          return
        }
        setCalendar(cal)
        latestCalendarRef.current = cal
        // Jump to first empty door automatically if some are filled
        for (let d = 1; d <= 24; d++) {
          if (!isDoorFilled(cal.doors[d])) {
            setActiveDay(d)
            break
          }
        }
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [id, user])

  const persistDoors = useCallback(async (calId: string, doors: Record<number, DoorContent>) => {
    setSaveStatus('saving')
    try {
      const updated = await repo.updateCalendar(calId, { doors })
      latestCalendarRef.current = updated
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }, [])

  const updateCurrentDoor = useCallback(
    (updater: (prev: DoorContent) => DoorContent, immediate = false) => {
      setCalendar((prev) => {
        if (!prev) return prev
        const existing = prev.doors[activeDay] ?? createEmptyDoor(activeDay)
        const nextDoor = {
          ...updater(existing),
          day: activeDay,
          updatedAt: new Date().toISOString(),
        }
        const nextDoors = { ...prev.doors, [activeDay]: nextDoor }
        const nextCal = { ...prev, doors: nextDoors }
        latestCalendarRef.current = nextCal

        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
        if (immediate) {
          persistDoors(prev.id, nextDoors)
        } else {
          setSaveStatus('saving')
          saveTimerRef.current = window.setTimeout(() => {
            persistDoors(prev.id, nextDoors)
          }, 450)
        }
        return nextCal
      })
    },
    [activeDay, persistDoors],
  )

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    }
  }, [])

  const currentDoor: DoorContent = calendar?.doors[activeDay] ?? createEmptyDoor(activeDay)
  const resolvedPhotoUrl = useResolvedMediaUrl(currentDoor.photo?.url)
  const resolvedVideoUrl = useResolvedMediaUrl(currentDoor.video?.url)

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !calendar || !user) return
    if (file.size > 30 * 1024 * 1024) {
      setUploadError('La foto original supera los 30 MB.')
      return
    }
    setUploadError(null)
    setOptimizationNote(null)
    setUploadingKind('photo')
    setUploadProgress({ percent: 35, stage: 'Optimizando foto a WebP...' })
    try {
      const compressed = await compressImage(file)
      setUploadProgress({ percent: 80, stage: 'Subiendo foto optimizada...' })
      const asset = await repo.uploadMediaFile(compressed.blob, {
        userId: user.id,
        calendarId: calendar.id,
        day: activeDay,
        kind: 'photo',
        fileName: compressed.fileName,
      })
      updateCurrentDoor((d) => ({ ...d, photo: asset }), true)
      if (compressed.wasCompressed && compressed.savedPercent > 0) {
        setOptimizationNote(
          `Foto optimizada automáticamente: ${formatBytes(compressed.originalBytes)} → ${formatBytes(compressed.compressedBytes)} (-${compressed.savedPercent}%)`,
        )
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Error al subir la foto.')
    } finally {
      setUploadingKind(null)
      setUploadProgress(null)
      e.target.value = ''
    }
  }

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !calendar || !user) return
    setUploadError(null)
    setOptimizationNote(null)
    setUploadingKind('video')
    setUploadProgress({ percent: 5, stage: 'Analizando vídeo...' })
    try {
      const compressed = await compressVideo(file, (percent, stage) => {
        setUploadProgress({ percent, stage })
      })
      setUploadProgress({ percent: 98, stage: 'Subiendo vídeo optimizado...' })
      const asset = await repo.uploadMediaFile(compressed.blob, {
        userId: user.id,
        calendarId: calendar.id,
        day: activeDay,
        kind: 'video',
        fileName: compressed.fileName,
      })
      updateCurrentDoor((d) => ({ ...d, video: asset }), true)
      if (compressed.wasCompressed && compressed.savedPercent > 0) {
        setOptimizationNote(
          `Vídeo optimizado automáticamente a 720p: ${formatBytes(compressed.originalBytes)} → ${formatBytes(compressed.compressedBytes)} (-${compressed.savedPercent}%)`,
        )
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Error al subir el vídeo.')
    } finally {
      setUploadingKind(null)
      setUploadProgress(null)
      e.target.value = ''
    }
  }

  const handleSaveAudioBlob = async (blob: Blob, fileName: string) => {
    if (!calendar || !user) return
    setUploadError(null)
    setUploadingKind('audio')
    try {
      const asset = await repo.uploadMediaFile(blob, {
        userId: user.id,
        calendarId: calendar.id,
        day: activeDay,
        kind: 'audio',
        fileName,
      })
      updateCurrentDoor((d) => ({ ...d, audio: asset }), true)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Error al guardar el audio.')
    } finally {
      setUploadingKind(null)
    }
  }

  if (loading || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf6ef] text-sm font-semibold text-[#7d625b]">
        Abriendo editor de puertas...
      </div>
    )
  }

  if (notFound || !calendar) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fbf6ef] px-5 text-center text-[#2a1014]">
        <h1 className="font-serif-display text-3xl">No encontramos este calendario</h1>
        <p className="mt-2 text-sm text-[#6b4b45]">Es posible que pertenezca a otra cuenta o haya sido eliminado.</p>
        <Link
          to="/panel"
          className="mt-5 rounded-2xl bg-[#b3122e] px-6 py-3 text-sm font-bold text-white hover:bg-[#8f1028]"
        >
          Volver a Mis calendarios
        </Link>
      </div>
    )
  }

  const filledCount = countFilledDoors(calendar.doors)
  const theme = THEMES[calendar.theme] ?? THEMES.burgundy
  const promptIdea = DAILY_PROMPTS[activeDay] || DAILY_PROMPTS[1]
  const spotifyPreview = currentDoor.link?.url ? parseSpotifyEmbedUrl(currentDoor.link.url) : null
  const videoEmbedPreview = currentDoor.videoUrl ? parseVideoEmbedUrl(currentDoor.videoUrl) : null

  const attachmentButtons = [
    {
      id: 'photo' as const,
      label: 'Foto',
      icon: ImageIcon,
      hasContent: Boolean(currentDoor.photo?.url),
    },
    {
      id: 'audio' as const,
      label: 'Voz',
      icon: Mic,
      hasContent: Boolean(currentDoor.audio?.url),
    },
    {
      id: 'video' as const,
      label: 'Vídeo',
      icon: Video,
      hasContent: Boolean(currentDoor.video?.url || currentDoor.videoUrl?.trim()),
    },
    {
      id: 'link' as const,
      label: 'Enlace',
      icon: Link2,
      hasContent: Boolean(currentDoor.link?.url?.trim()),
    },
    {
      id: 'voucher' as const,
      label: 'Vale',
      icon: Ticket,
      hasContent: Boolean(currentDoor.voucher?.title?.trim()),
    },
  ]

  return (
    <div className="min-h-screen bg-[#fbf6ef] pb-28 text-[#2a1014]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#eadbcc] bg-[#fbf6ef]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[600px] items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              to="/panel"
              title="Mis calendarios"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3e9de] text-[#5f423e] hover:bg-[#e7d8c6]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="min-w-0 text-left"
            >
              <p className="text-[11px] text-[#7d625b]">Calendario para</p>
              <div className="flex items-baseline gap-2">
                <h1 className="font-serif-display truncate text-xl font-medium leading-tight sm:text-2xl">
                  {calendar.recipientName}
                </h1>
                <span className="shrink-0 text-xs font-bold text-[#b3122e] underline-offset-2 hover:underline">
                  Cambiar
                </span>
              </div>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to={`/e/${calendar.id}/vista`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f3e9de] px-3 py-2.5 text-xs font-bold text-[#2a1014] transition hover:bg-[#e8d9c7] sm:px-3.5 sm:text-sm"
            >
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Vista previa</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowShare(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#b3122e] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#8f1028] sm:px-4 sm:text-sm"
            >
              <Share2 className="h-4 w-4" />
              Compartir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[600px] px-4 pt-5">
        {/* Progress Bar & Autosave Badge */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e9dccb]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.max(4, (filledCount / 24) * 100)}%`, backgroundColor: theme.accent }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#7d625b]">
            {filledCount} de 24 puertas ·{' '}
            {saveStatus === 'saving'
              ? 'Guardando...'
              : saveStatus === 'error'
                ? 'Error al guardar'
                : '✓ Guardado automáticamente'}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f3ec] px-3 py-1 text-xs font-extrabold text-[#1f5a43]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1f9e58]" />
            Progreso guardado
          </span>
        </div>

        {/* Friendly reassurance tip */}
        <div className="mt-4 rounded-2xl border border-[#ebd7ad] bg-[#fff4dc] px-4 py-3 text-xs leading-relaxed text-[#5a3c1a]">
          <strong>No tienes que hacerlo todo hoy.</strong> Cada cambio queda guardado al momento y puedes compartirlo
          ya: hasta la víspera de cada fecha puedes rellenar o rehacer esa puerta las veces que haga falta.
        </div>

        {/* Horizontal 1..24 Day Strip */}
        <nav aria-label="Selector de días" className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
          {Array.from({ length: 24 }, (_, idx) => idx + 1).map((day) => {
            const filled = isDoorFilled(calendar.doors[day])
            const active = day === activeDay
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setActiveDay(day)
                  setOpenPanel(null)
                  setUploadError(null)
                  setOptimizationNote(null)
                }}
                className={[
                  'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition',
                  active
                    ? 'bg-[#b3122e] text-white shadow-md'
                    : filled
                      ? 'border border-[#ecc4bd] bg-[#fbe9e3] text-[#b3122e] hover:bg-[#f7d8ce]'
                      : 'border border-[#eadbcc] bg-white text-[#7d625b] hover:border-[#d4bea6] hover:text-[#2a1014]',
                ].join(' ')}
              >
                {day === 24 && !active ? (
                  <span className="flex items-center gap-0.5">
                    24
                  </span>
                ) : (
                  day
                )}
                {filled && !active && (
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#b3122e]" />
                )}
                {day === 24 && (
                  <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-[#d4a038]" />
                )}
              </button>
            )
          })}
        </nav>

        {/* Active Door Editor Card */}
        <section className="mt-3 rounded-[22px] border border-[#ecdfd2] bg-white p-5 shadow-sm">
          {/* Door Header */}
          <header className="flex items-center gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-xs"
              style={{ backgroundColor: activeDay === 24 ? '#c49a3c' : theme.accent }}
            >
              {activeDay}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b07d3a]">
                {activeDay === 24 ? 'Puerta 24 · La estrella final' : `Puerta ${activeDay}`}
              </p>
              <p className="text-sm text-[#7d625b]">
                {calendar.unlockMode === 'all_open'
                  ? 'Disponible de inmediato (modo todas abiertas)'
                  : `Se abre el ${formatDoorDateLabel(calendar, activeDay)}`}
              </p>
            </div>
          </header>

          {/* Editorial Textarea */}
          <div className="mt-4">
            <textarea
              rows={6}
              value={currentDoor.message}
              onChange={(e) => updateCurrentDoor((d) => ({ ...d, message: e.target.value }))}
              placeholder={`Escribe algo para ${calendar.recipientName}…\n\nIdea: ${promptIdea}`}
              className="font-serif-display w-full resize-y rounded-2xl border border-[#ecdfd2] bg-[#fffdfa] p-4 text-lg leading-relaxed text-[#2a1014] placeholder:text-[#a68f84] focus:border-[#b3122e] focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => updateCurrentDoor((d) => ({ ...d, message: promptIdea }), true)}
                className="text-xs font-bold text-[#b07d3a] hover:text-[#8a5d22] hover:underline"
              >
                ✦ Usar esta idea
              </button>
              {currentDoor.message.trim() && (
                <span className="text-[11px] text-[#9b8479]">{currentDoor.message.length} caracteres</span>
              )}
            </div>
          </div>

          {/* 5 Combinable Attachment Buttons */}
          <div className="mt-5 grid grid-cols-5 gap-2">
            {attachmentButtons.map((btn) => {
              const Icon = btn.icon
              const isSelected = openPanel === btn.id
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setOpenPanel(isSelected ? null : btn.id)}
                  className={[
                    'relative flex flex-col items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-bold transition',
                    isSelected
                      ? 'bg-[#2a1014] text-white shadow-sm'
                      : btn.hasContent
                        ? 'border border-[#ecc4bd] bg-[#fbe9e3] text-[#9b1028] hover:bg-[#f6d9cf]'
                        : 'bg-[#f8f1e9] text-[#2a1014] hover:bg-[#efe3d5]',
                  ].join(' ')}
                >
                  <Icon className="h-5 w-5" />
                  <span>{btn.label}</span>
                  {btn.hasContent && (
                    <span
                      className={`absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full ${
                        isSelected ? 'bg-[#f3d68f] text-[#2a1014]' : 'bg-[#1f9e58] text-white'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {uploadProgress && (
            <div className="mt-3 rounded-xl border border-[#ebd7ad] bg-[#fff8e8] p-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#5a3c1a]">
                <span>{uploadProgress.stage}</span>
                <span>{uploadProgress.percent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#efe1c1]">
                <div
                  className="h-full rounded-full bg-[#b3122e] transition-all duration-300"
                  style={{ width: `${uploadProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {optimizationNote && !uploadProgress && (
            <p className="mt-3 rounded-xl bg-[#e8f3ec] px-3.5 py-2 text-xs font-semibold text-[#1f5a43]">
              ✓ {optimizationNote}
            </p>
          )}

          {uploadError && (
            <p className="mt-3 rounded-xl bg-[#fbe9e3] px-3.5 py-2 text-xs font-semibold text-[#9b1028]">
              {uploadError}
            </p>
          )}

          {/* EXPANDED ATTACHMENT EDITORS */}
          <div className="mt-4 space-y-3">
            {/* PHOTO PANEL */}
            {(openPanel === 'photo' || (!openPanel && currentDoor.photo?.url)) && (
              <div className="rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">Foto</p>
                  {currentDoor.photo?.url && (
                    <button
                      type="button"
                      onClick={async () => {
                        await repo.removeMediaAsset(currentDoor.photo)
                        updateCurrentDoor((d) => ({ ...d, photo: null }), true)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#9b1028] hover:bg-[#fbe9e3]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Quitar
                    </button>
                  )}
                </div>

                {resolvedPhotoUrl ? (
                  <img
                    src={resolvedPhotoUrl}
                    alt={`Foto puerta ${activeDay}`}
                    className="mt-3 max-h-64 w-full rounded-xl object-cover shadow-xs"
                  />
                ) : (
                  <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#dcc9b5] bg-white px-4 py-6 text-center transition hover:border-[#b3122e]">
                    <Upload className="h-6 w-6 text-[#b3122e]" />
                    <span className="mt-2 text-sm font-bold text-[#2a1014]">
                      {uploadingKind === 'photo' ? 'Subiendo foto...' : 'Elegir una foto de tu galería'}
                    </span>
                    <span className="mt-0.5 text-xs text-[#7d625b]">Se optimiza automáticamente a WebP antes de subir</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingKind === 'photo'}
                      onChange={handlePhotoUpload}
                    />
                  </label>
                )}
              </div>
            )}

            {/* AUDIO / VOICE PANEL */}
            {(openPanel === 'audio' || (!openPanel && currentDoor.audio?.url)) && (
              <VoiceRecorder
                value={currentDoor.audio}
                uploading={uploadingKind === 'audio'}
                onSaveBlob={handleSaveAudioBlob}
                onRemove={async () => {
                  await repo.removeMediaAsset(currentDoor.audio)
                  updateCurrentDoor((d) => ({ ...d, audio: null }), true)
                }}
              />
            )}

            {/* VIDEO PANEL */}
            {(openPanel === 'video' || (!openPanel && (currentDoor.video?.url || currentDoor.videoUrl?.trim()))) && (
              <div className="rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">Vídeo</p>
                  {(currentDoor.video?.url || currentDoor.videoUrl?.trim()) && (
                    <button
                      type="button"
                      onClick={async () => {
                        await repo.removeMediaAsset(currentDoor.video)
                        updateCurrentDoor((d) => ({ ...d, video: null, videoUrl: null }), true)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#9b1028] hover:bg-[#fbe9e3]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Quitar
                    </button>
                  )}
                </div>

                {resolvedVideoUrl ? (
                  <video controls playsInline src={resolvedVideoUrl} className="max-h-60 w-full rounded-xl bg-black" />
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#dfcfc0] bg-white px-4 py-3 text-sm font-bold text-[#2a1014] hover:bg-[#f8f1e9]">
                    <Upload className="h-4 w-4 text-[#b3122e]" />
                    {uploadingKind === 'video' ? 'Optimizando y subiendo vídeo...' : 'Subir vídeo (se comprime auto a 720p)'}
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      disabled={uploadingKind === 'video'}
                      onChange={handleVideoUpload}
                    />
                  </label>
                )}

                <div>
                  <label className="text-[11px] font-bold text-[#7d625b]">O pega un enlace de YouTube / Vimeo</label>
                  <input
                    type="url"
                    value={currentDoor.videoUrl || ''}
                    onChange={(e) => updateCurrentDoor((d) => ({ ...d, videoUrl: e.target.value }))}
                    placeholder="https://youtube.com/watch?v=... o https://vimeo.com/..."
                    className="mt-1 w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2 text-sm"
                  />
                  {videoEmbedPreview && (
                    <div className="mt-2.5 aspect-video overflow-hidden rounded-xl bg-black">
                      <iframe src={videoEmbedPreview.embedUrl} title="Vista previa vídeo" className="h-full w-full" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* LINK / SPOTIFY PANEL */}
            {(openPanel === 'link' || (!openPanel && currentDoor.link?.url?.trim())) && (
              <div className="rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">
                    Enlace o canción de Spotify
                  </p>
                  {currentDoor.link?.url?.trim() && (
                    <button
                      type="button"
                      onClick={() => updateCurrentDoor((d) => ({ ...d, link: null }), true)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#9b1028] hover:bg-[#fbe9e3]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Quitar
                    </button>
                  )}
                </div>

                <input
                  type="url"
                  value={currentDoor.link?.url || ''}
                  onChange={(e) => {
                    const raw = e.target.value
                    updateCurrentDoor((d) => ({
                      ...d,
                      link: raw.trim()
                        ? {
                            url: normalizeUrl(raw),
                            label: d.link?.label || '',
                            kind: detectLinkKind(normalizeUrl(raw)),
                          }
                        : null,
                    }))
                  }}
                  placeholder="Pega enlace de Spotify (canción/playlist) o cualquier web..."
                  className="w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2.5 text-sm"
                />

                <input
                  type="text"
                  value={currentDoor.link?.label || ''}
                  onChange={(e) =>
                    updateCurrentDoor((d) => ({
                      ...d,
                      link: d.link ? { ...d.link, label: e.target.value } : { url: '', label: e.target.value },
                    }))
                  }
                  placeholder="Texto del botón (opcional, ej. Escuchar nuestra canción)"
                  className="w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2 text-sm"
                />

                {spotifyPreview && (
                  <iframe
                    src={spotifyPreview}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="rounded-xl"
                    title="Vista previa Spotify"
                  />
                )}
              </div>
            )}

            {/* VOUCHER / COUPON PANEL */}
            {(openPanel === 'voucher' || (!openPanel && currentDoor.voucher?.title?.trim())) && (
              <div className="rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">Vale para canjear</p>
                  {currentDoor.voucher?.title?.trim() && (
                    <button
                      type="button"
                      onClick={() => updateCurrentDoor((d) => ({ ...d, voucher: null }), true)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#9b1028] hover:bg-[#fbe9e3]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Quitar
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={currentDoor.voucher?.title || ''}
                  onChange={(e) => {
                    const title = e.target.value
                    updateCurrentDoor((d) => ({
                      ...d,
                      voucher:
                        title.trim() || d.voucher?.subtitle?.trim()
                          ? { title, subtitle: d.voucher?.subtitle || '' }
                          : null,
                    }))
                  }}
                  placeholder="Ej. Una cena donde tú elijas"
                  className="w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2.5 text-sm font-semibold"
                />

                <input
                  type="text"
                  value={currentDoor.voucher?.subtitle || ''}
                  onChange={(e) =>
                    updateCurrentDoor((d) => ({
                      ...d,
                      voucher: { title: d.voucher?.title || '', subtitle: e.target.value },
                    }))
                  }
                  placeholder="Condición opcional (ej. Canjeable cuando tú quieras)"
                  className="w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2 text-sm"
                />

                {currentDoor.voucher?.title?.trim() && (
                  <VoucherTicket voucher={currentDoor.voucher} senderName={calendar.senderName} compact />
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Sticky Bottom Prev / Next Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-[#eadbcc] bg-[#fbf6ef]/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-[600px] grid-cols-3 gap-2.5 px-4 py-3">
          <button
            type="button"
            disabled={activeDay <= 1}
            onClick={() => {
              setActiveDay((d) => Math.max(1, d - 1))
              setOpenPanel(null)
            }}
            className="rounded-xl bg-[#f3e9de] py-3 text-sm font-bold text-[#2a1014] transition hover:bg-[#e7d8c5] disabled:opacity-40"
          >
            Anterior
          </button>

          {activeDay < 24 ? (
            <button
              type="button"
              onClick={() => {
                setActiveDay((d) => Math.min(24, d + 1))
                setOpenPanel(null)
              }}
              className="col-span-2 rounded-xl bg-[#b3122e] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#8f1028]"
            >
              Siguiente puerta ({activeDay + 1})
            </button>
          ) : (
            <Link
              to={`/e/${calendar.id}/vista`}
              className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-[#b3122e] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#8f1028]"
            >
              <Eye className="h-4 w-4" /> Ver calendario completo
            </Link>
          )}
        </div>
      </footer>

      {showShare && (
        <ShareModal
          calendar={calendar}
          storageMode={storageMode}
          onUpdatePin={async (pin) => {
            const updated = await repo.updateCalendar(calendar.id, { pinCode: pin })
            setCalendar(updated)
          }}
          onClose={() => setShowShare(false)}
        />
      )}

      {showSettings && (
        <CalendarSettingsModal
          calendar={calendar}
          onSave={async (patch) => {
            const updated = await repo.updateCalendar(calendar.id, patch)
            setCalendar(updated)
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}
