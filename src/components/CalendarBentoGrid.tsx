import { useState } from 'react'
import confetti from 'canvas-confetti'
import { Lock, Mic, Music, Play, Sparkles, Ticket, FileText } from 'lucide-react'
import type { AdventCalendar, DoorContent } from '../types/advent'
import { isDoorFilled, isDoorUnlocked, formatDoorShortDate } from '../types/advent'
import { BENTO_LAYOUT, THEMES, type BentoTileSpec } from '../data/themes'
import { useResolvedMediaUrl } from '../services/mediaDb'
import { parseSpotifyEmbedUrl } from '../services/embedHelpers'

interface CalendarBentoGridProps {
  calendar: AdventCalendar
  openedDays: number[]
  forceUnlockAll?: boolean
  compact?: boolean
  onOpenDoor: (day: number) => void
}

function OpenedDoorPreview({
  door,
  day,
  isStar,
}: {
  door?: DoorContent
  day: number
  isStar: boolean
}) {
  const photoSrc = useResolvedMediaUrl(door?.photo?.url)
  const hasSpotify = Boolean(door?.link?.url && parseSpotifyEmbedUrl(door.link.url))

  if (photoSrc) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[12px]">
        <img src={photoSrc} alt={`Puerta ${day}`} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2.5 text-sm font-extrabold text-white drop-shadow">{day}</span>
      </div>
    )
  }

  if (door?.voucher?.title?.trim()) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-[12px] border border-dashed border-[#b8893d] bg-gradient-to-br from-[#fff7dc] to-[#f4d895] p-2 text-center text-[#2a1014]">
        <Ticket className="h-5 w-5 text-[#9b1028]" />
        <span className="mt-1 line-clamp-2 text-[10px] font-bold leading-tight">{door.voucher.title}</span>
        <span className="absolute bottom-1.5 left-2 text-xs font-extrabold text-[#9b1028]">{day}</span>
      </div>
    )
  }

  if (hasSpotify) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center rounded-[12px] bg-gradient-to-br from-[#14442a] to-[#0b2617] p-2 text-white">
        <Music className="h-6 w-6 text-[#1ed760]" />
        <span className="mt-1 text-[10px] font-semibold text-white/85">Canción</span>
        <span className="absolute bottom-1.5 left-2 text-xs font-extrabold text-white/90">{day}</span>
      </div>
    )
  }

  if (door?.video?.url || door?.videoUrl) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center rounded-[12px] bg-gradient-to-br from-[#2a1014] to-[#130608] p-2 text-[#f3d68f]">
        <Play className="h-6 w-6 fill-current" />
        <span className="mt-1 text-[10px] font-semibold">Vídeo</span>
        <span className="absolute bottom-1.5 left-2 text-xs font-extrabold text-white/90">{day}</span>
      </div>
    )
  }

  if (door?.audio?.url) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center rounded-[12px] bg-[#fbf3e8] p-2 text-[#8f1028]">
        <Mic className="h-5 w-5" />
        <span className="mt-1 text-[10px] font-bold">Voz</span>
        <span className="absolute bottom-1.5 left-2 text-xs font-extrabold">{day}</span>
      </div>
    )
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center rounded-[12px] p-2 text-center ${
        isStar ? 'bg-gradient-to-br from-[#f8e19d] to-[#d9ad54] text-[#3a1a07]' : 'bg-[#fffaf2] text-[#2a1014]'
      }`}
    >
      <FileText className="h-4 w-4 opacity-60" />
      {door?.message?.trim() && (
        <span className="mt-1 line-clamp-2 font-serif-display text-[10px] leading-tight opacity-85">
          {door.message}
        </span>
      )}
      <span className="absolute bottom-1.5 left-2 text-xs font-extrabold opacity-75">{day}</span>
    </div>
  )
}

function DoorTile({
  spec,
  calendar,
  opened,
  forceUnlockAll,
  shaking,
  onClick,
}: {
  spec: BentoTileSpec
  calendar: AdventCalendar
  opened: boolean
  forceUnlockAll?: boolean
  shaking: boolean
  onClick: () => void
}) {
  const theme = THEMES[calendar.theme] ?? THEMES.burgundy
  const variant = theme.doorVariants[spec.variantIndex]
  const door = calendar.doors[spec.day]
  const filled = isDoorFilled(door)
  const { unlocked, isToday } = isDoorUnlocked(calendar, spec.day, { forceUnlockAll })
  const isStar = spec.day === 24

  // Responsive placement: on desktop lg: use exact Bento 8x4 coordinates; on mobile use clean responsive grid
  const desktopStyle: React.CSSProperties = {
    ['--col-start' as string]: spec.colStart,
    ['--col-span' as string]: spec.colSpan,
    ['--row-start' as string]: spec.rowStart,
    ['--row-span' as string]: spec.rowSpan,
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Puerta ${spec.day}`}
      style={desktopStyle}
      className={[
        'group relative select-none overflow-hidden rounded-[14px] text-left transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#f3d68f]',
        // Mobile span rules: Day 24 spans 2 columns on mobile; desktop uses CSS vars
        isStar ? 'col-span-2 min-h-[140px] md:col-span-3' : 'min-h-[96px] sm:min-h-[108px]',
        'lg:[grid-column:var(--col-start)/span_var(--col-span)] lg:[grid-row:var(--row-start)/span_var(--row-span)] lg:min-h-0',
        unlocked ? 'cursor-pointer hover:-translate-y-0.5 hover:brightness-105' : 'cursor-not-allowed opacity-90',
        isToday && unlocked && !opened ? 'animate-glow-pulse' : '',
        shaking ? 'animate-shake' : '',
      ].join(' ')}
    >
      {opened && filled ? (
        <div
          className="h-full w-full rounded-[14px] p-[2px]"
          style={{
            background: `linear-gradient(135deg, ${theme.goldSoft}, ${theme.gold})`,
          }}
        >
          <OpenedDoorPreview door={door} day={spec.day} isStar={isStar} />
        </div>
      ) : isStar ? (
        /* Day 24 · LA ESTRELLA golden showcase card */
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] p-4 sm:p-5"
          style={{
            background: 'linear-gradient(135deg, #f3dc98 0%, #dfb964 52%, #c9993c 100%)',
            boxShadow: 'inset 0 0 0 2px rgba(255, 246, 214, 0.7), 0 12px 30px -12px rgba(0,0,0,0.45)',
          }}
        >
          <div className="flex items-start justify-between">
            <span className="font-serif-display text-4xl font-medium leading-none text-[#2c1506] sm:text-5xl">24</span>
            {isToday ? (
              <span className="rounded-full bg-[#fffaf0] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5a0d1a] shadow-sm">
                HOY
              </span>
            ) : !unlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2.5 py-1 text-[10px] font-bold text-[#2c1506]">
                <Lock className="h-3 w-3" /> 24 dic
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-[10px] font-bold text-[#5a0d1a]">
                <Sparkles className="h-3 w-3" /> Abrir
              </span>
            )}
          </div>

          {/* Big cream festive star illustration */}
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="pointer-events-none absolute right-5 bottom-4 h-24 w-24 drop-shadow-md transition duration-300 group-hover:scale-105 group-hover:rotate-6 sm:h-28 sm:w-28"
          >
            <path
              d="M60 8 L73 42 L110 45 L82 69 L91 106 L60 86 L29 106 L38 69 L10 45 L47 42 Z"
              fill="#fff9ec"
            />
            <circle cx="60" cy="60" r="8" fill="#dfb964" />
          </svg>

          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4b280b]/85">La estrella</p>
        </div>
      ) : (
        /* Gift-wrapped door 1..23 */
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] p-2.5"
          style={{
            backgroundColor: variant.bg,
            color: variant.text,
            boxShadow: `inset 0 0 0 1.5px ${theme.gold}88, 0 8px 18px -10px rgba(0,0,0,0.45)`,
          }}
        >
          {/* Vertical & Horizontal golden ribbons */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2 opacity-85"
            style={{ backgroundColor: variant.ribbon }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 opacity-85"
            style={{ backgroundColor: variant.ribbon }}
          />
          {/* Center bow knot */}
          <svg
            viewBox="0 0 44 26"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-6 w-9 -translate-x-1/2 -translate-y-1/2 drop-shadow-sm transition duration-200 group-hover:scale-110"
          >
            <path
              d="M22 13 C15 4, 4 5, 6 13 C8 20, 16 18, 22 14 Z"
              fill={variant.ribbon}
            />
            <path
              d="M22 13 C29 4, 40 5, 38 13 C36 20, 28 18, 22 14 Z"
              fill={variant.ribbon}
            />
            <circle cx="22" cy="13" r="4.2" fill="#f9e6b3" stroke={variant.ribbon} strokeWidth="1" />
          </svg>

          {/* Top-right indicator: lock if future, dot if filled & available */}
          <div className="relative z-10 flex justify-end">
            {!unlocked ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/20 backdrop-blur-[2px]">
                <Lock className="h-3 w-3 opacity-85" />
              </span>
            ) : isToday ? (
              <span className="rounded-full bg-[#fffaf0] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#5a0d1a]">
                Hoy
              </span>
            ) : filled ? (
              <span
                className="h-2 w-2 rounded-full shadow-sm"
                style={{ backgroundColor: spec.variantIndex < 2 ? '#fffaf0' : theme.accent }}
              />
            ) : null}
          </div>

          {/* Bottom-left day number */}
          <span className="relative z-10 text-xl font-extrabold leading-none tracking-tight sm:text-2xl">
            {spec.day}
          </span>
        </div>
      )}
    </button>
  )
}

export function CalendarBentoGrid({
  calendar,
  openedDays,
  forceUnlockAll = false,
  compact = false,
  onOpenDoor,
}: CalendarBentoGridProps) {
  const [shakingDay, setShakingDay] = useState<number | null>(null)
  const [lockedToast, setLockedToast] = useState<string | null>(null)
  const openedSet = new Set(openedDays)

  const handleTileClick = (day: number) => {
    const status = isDoorUnlocked(calendar, day, { forceUnlockAll })
    if (!status.unlocked) {
      setShakingDay(day)
      const dayLabel = formatDoorShortDate(calendar, day)
      setLockedToast(
        `La puerta ${day} se abre el ${dayLabel} (faltan ${status.daysLeft} ${status.daysLeft === 1 ? 'día' : 'días'}).`,
      )
      window.setTimeout(() => setShakingDay(null), 500)
      window.setTimeout(() => setLockedToast(null), 3200)
      return
    }

    if (day === 24) {
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#f3d68f', '#b3122e', '#ffffff', '#e6c27a', '#2c8a57'],
      })
    }
    onOpenDoor(day)
  }

  return (
    <div className="relative w-full">
      <div
        className={[
          'mx-auto grid w-full grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8 lg:grid-rows-4',
          compact ? 'max-w-[320px] !grid-cols-3 !gap-2' : 'max-w-[1060px] lg:h-[520px]',
        ].join(' ')}
      >
        {BENTO_LAYOUT.map((spec) => (
          <DoorTile
            key={spec.day}
            spec={spec}
            calendar={calendar}
            opened={openedSet.has(spec.day)}
            forceUnlockAll={forceUnlockAll}
            shaking={shakingDay === spec.day}
            onClick={() => handleTileClick(spec.day)}
          />
        ))}
      </div>

      {/* Locked door toast notification */}
      {lockedToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#e6c27a]/60 bg-[#2a1014]/95 px-5 py-2.5 text-center text-sm font-semibold text-[#fbf3e8] shadow-xl backdrop-blur-md"
        >
          {lockedToast}
        </div>
      )}
    </div>
  )
}
