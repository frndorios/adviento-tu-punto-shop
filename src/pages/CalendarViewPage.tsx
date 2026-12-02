import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import confetti from 'canvas-confetti'
import { ArrowLeft, BookOpen, Lock, RotateCcw, Unlock, Volume2, VolumeX } from 'lucide-react'
import type { AdventCalendar } from '../types/advent'
import { isDoorUnlocked } from '../types/advent'
import { THEMES } from '../data/themes'
import * as repo from '../services/repository'
import { isSoundMuted, playUnwrapChime, setSoundMuted } from '../services/soundEffects'
import { Snowfall } from '../components/Snowfall'
import { WrapperArt } from '../components/WrapperArt'
import { CalendarBentoGrid } from '../components/CalendarBentoGrid'
import { DoorModal } from '../components/DoorModal'

interface CalendarViewPageProps {
  previewMode?: boolean
}

export function CalendarViewPage({ previewMode = false }: CalendarViewPageProps) {
  const { id, slug } = useParams<{ id?: string; slug?: string }>()
  const [calendar, setCalendar] = useState<AdventCalendar | null>(null)
  const [loading, setLoading] = useState(true)
  const [unwrapped, setUnwrapped] = useState(false)
  const [unwrapping, setUnwrapping] = useState(false)
  const [muted, setMuted] = useState(() => isSoundMuted())
  const [activeDay, setActiveDay] = useState<number | null>(null)
  const [openedDays, setOpenedDays] = useState<number[]>([])
  const [forceUnlockAll, setForceUnlockAll] = useState(previewMode)
  const [pinEntry, setPinEntry] = useState('')
  const [pinUnlocked, setPinUnlocked] = useState(false)
  const [pinError, setPinError] = useState(false)

  const toggleSound = () => {
    const next = !muted
    setMuted(next)
    setSoundMuted(next)
  }

  const handleUnwrap = () => {
    if (unwrapping) return
    playUnwrapChime()
    confetti({
      particleCount: 55,
      spread: 75,
      startVelocity: 28,
      scalar: 0.85,
      origin: { y: 0.55 },
      colors: ['#fecd65', '#fff4cc', '#e6c27a', '#ffffff'],
    })
    setUnwrapping(true)
    window.setTimeout(() => {
      setUnwrapped(true)
      setUnwrapping(false)
    }, 380)
  }

  useEffect(() => {
    let mounted = true
    setLoading(true)
    const fetcher = previewMode && id ? repo.getCalendarById(id) : slug ? repo.getCalendarBySlug(slug) : Promise.resolve(null)
    fetcher
      .then((cal) => {
        if (!mounted) return
        setCalendar(cal)
        if (cal) {
          document.title = `Para ${cal.recipientName} · Calendario de Adviento`
          setOpenedDays(repo.getOpenedDays(cal.id))
        }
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
      <div className="flex min-h-screen items-center justify-center bg-[#5a0d1a] text-sm font-semibold text-[#e9cfc4]">
        Preparando tu regalo...
      </div>
    )
  }

  if (!calendar) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#5a0d1a] px-5 text-center text-[#fbf3e8]">
        <h1 className="font-serif-display text-3xl">Este calendario no existe</h1>
        <p className="mt-2 max-w-md text-sm text-[#e9cfc4]">
          Comprueba que el enlace esté completo o pide a quien te lo envió que te lo vuelva a compartir.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-[#fbf3e8] px-6 py-3 text-sm font-extrabold text-[#5a0d1a] hover:bg-white"
        >
          Ir al inicio
        </Link>
      </div>
    )
  }

  const theme = THEMES[calendar.theme] ?? THEMES.burgundy
  const needsPin = Boolean(!previewMode && calendar.pinCode && !pinUnlocked)
  const keepsakePath = previewMode ? `/e/${calendar.id}/recuerdo` : `/c/${calendar.shareSlug}/recuerdo`

  const handleOpenDoor = (day: number) => {
    setActiveDay(day)
    const next = repo.markDayOpened(calendar.id, day)
    setOpenedDays(next)
  }

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-x-hidden"
      style={{ background: theme.bgDarkRadial, color: theme.textOnDark }}
    >
      <Snowfall enabled={calendar.snowfall} />

      {/* Subtle Sound Toggle Button (top-right, below preview bar if in preview) */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
        title={muted ? 'Activar sonido de campanillas' : 'Silenciar sonido'}
        className={`fixed right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/30 text-[#f9f8f6] shadow-md backdrop-blur-md transition hover:bg-black/50 ${
          previewMode ? 'top-14' : 'top-4'
        }`}
      >
        {muted ? <VolumeX className="h-4 w-4 opacity-75" /> : <Volume2 className="h-4 w-4 text-[#fecd65]" />}
      </button>

      {/* Creator Preview Top Bar */}
      {previewMode && (
        <div
          className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-white shadow-md sm:px-6 sm:text-sm"
          style={{ backgroundColor: theme.accent }}
        >
          <Link to={`/e/${calendar.id}`} className="inline-flex items-center gap-1.5 hover:underline">
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a editar</span>
            <span className="hidden font-normal opacity-80 sm:inline">· todo está guardado</span>
          </Link>

          <button
            type="button"
            onClick={() => setForceUnlockAll((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-xs font-bold text-white transition hover:bg-black/40"
          >
            {forceUnlockAll ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {forceUnlockAll ? 'Modo prueba: todas abiertas' : 'Simulando fecha real'}
          </button>
        </div>
      )}

      {/* Optional PIN Gate */}
      {needsPin ? (
        <main className="relative z-20 flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <div className="w-full max-w-sm rounded-[24px] border border-white/15 bg-black/25 p-7 backdrop-blur-md">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
              <Lock className="h-5 w-5" style={{ color: theme.gold }} />
            </div>
            <h1 className="font-serif-display mt-4 text-3xl">
              <span className="italic opacity-90">Para</span> {calendar.recipientName}
            </h1>
            <p className="mt-1.5 text-sm opacity-80">Introduce el PIN secreto que te dio {calendar.senderName}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (pinEntry.trim() === calendar.pinCode) {
                  setPinUnlocked(true)
                  setPinError(false)
                } else {
                  setPinError(true)
                }
              }}
              className="mt-5 space-y-3"
            >
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinEntry}
                onChange={(e) => {
                  setPinEntry(e.target.value)
                  setPinError(false)
                }}
                placeholder="PIN"
                className="w-full rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-center text-xl tracking-[0.4em] text-white placeholder:tracking-normal placeholder:text-white/40 focus:border-[#f3d68f] focus:outline-none"
              />
              {pinError && <p className="text-xs font-semibold text-[#ffd1d1]">PIN incorrecto. Inténtalo de nuevo.</p>}
              <button
                type="submit"
                className="w-full rounded-full py-3 text-sm font-extrabold shadow-md transition hover:scale-[1.02]"
                style={{ backgroundColor: theme.cream, color: theme.bgDark }}
              >
                Desbloquear regalo
              </button>
            </form>
          </div>
        </main>
      ) : !unwrapped ? (
        /* STEP 1: UNWRAP SCREEN (Envoltorio) */
        <main
          className={`relative z-20 flex flex-1 flex-col items-center justify-center px-5 py-12 text-center ${
            unwrapping ? 'animate-unwrap-burst' : ''
          }`}
        >
          <p className="text-sm font-medium tracking-wide" style={{ color: theme.mutedOnDark }}>
            Alguien ha preparado algo para ti
          </p>

          <div className="my-7 animate-float-slow">
            <WrapperArt
              wrapper={calendar.wrapper}
              recipientName={calendar.recipientName}
              accent={theme.accent}
              gold={theme.gold}
              className="h-64 w-64 sm:h-72 sm:w-72"
            />
          </div>

          <h1 className="font-serif-display text-5xl font-normal tracking-tight sm:text-6xl">
            <span className="italic opacity-90">Para</span> {calendar.recipientName}
          </h1>
          <p className="mt-2.5 text-base" style={{ color: theme.mutedOnDark }}>
            De parte de {calendar.senderName}
          </p>

          <button
            type="button"
            disabled={unwrapping}
            onClick={handleUnwrap}
            className="mt-8 rounded-full px-9 py-4 text-base font-extrabold shadow-xl transition hover:scale-105 hover:bg-white disabled:opacity-75"
            style={{ backgroundColor: theme.cream, color: theme.bgDark }}
          >
            Abrir mi regalo
          </button>
        </main>
      ) : (
        /* STEP 2: 24-DOOR BENTO ADVENT CALENDAR */
        <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 pt-6 pb-14 sm:px-6 sm:pt-8">
          <header className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: theme.gold }}>
              Calendario de Adviento · {calendar.year}
            </p>
            <h1 className="font-serif-display mt-1 text-4xl sm:text-5xl">
              <span className="italic opacity-90">Para</span> {calendar.recipientName}
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: theme.mutedOnDark }}>
              Hay 24 puertas esperándote
            </p>
          </header>

          <div className="mt-7 w-full">
            <CalendarBentoGrid
              calendar={calendar}
              openedDays={openedDays}
              forceUnlockAll={forceUnlockAll}
              onOpenDoor={handleOpenDoor}
            />
          </div>

          {/* Footer Signature + Final Keepsake PDF CTA */}
          <footer className="mt-8 flex flex-col items-center text-center">
            <p className="text-xs sm:text-sm" style={{ color: theme.mutedOnDark }}>
              Hecho con cariño por <strong className="font-semibold text-white">{calendar.senderName}</strong>
            </p>

            <Link
              to={keepsakePath}
              className="mt-4 inline-flex items-center gap-3.5 rounded-2xl px-6 py-3.5 text-left text-[#2c1506] shadow-xl transition hover:-translate-y-0.5 hover:brightness-105"
              style={{
                background: 'linear-gradient(135deg, #f6e2a5 0%, #e1bc68 100%)',
              }}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/65 text-[#5a0d1a]">
                <BookOpen className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-extrabold">Ver el recuerdo final</span>
                <span className="block text-xs opacity-80">Todo, día a día, en un PDF para guardarlo siempre</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setUnwrapped(false)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs opacity-65 transition hover:opacity-100"
            >
              <RotateCcw className="h-3 w-3" /> Ver envoltorio de nuevo
            </button>
          </footer>
        </main>
      )}

      {/* Door Reveal Modal */}
      {activeDay !== null && (
        <DoorModal
          calendar={calendar}
          day={activeDay}
          onClose={() => setActiveDay(null)}
          onNavigateDay={(next) => handleOpenDoor(next)}
          canNavigateTo={(d) => isDoorUnlocked(calendar, d, { forceUnlockAll }).unlocked}
        />
      )}
    </div>
  )
}
