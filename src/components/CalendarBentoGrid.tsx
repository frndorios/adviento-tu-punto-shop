import { useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { Lock, Mic, Music, Play, Sparkles, Ticket, FileText } from 'lucide-react'
import type { AdventCalendar, DoorContent } from '../types/advent'
import { isDoorFilled, isDoorUnlocked, formatDoorShortDate } from '../types/advent'
import { BENTO_LAYOUT, THEMES, type BentoTileSpec } from '../data/themes'
import { useResolvedMediaUrl } from '../services/mediaDb'
import { parseSpotifyEmbedUrl } from '../services/embedHelpers'
import { playDoorOpenChime, playLockedTap } from '../services/soundEffects'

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

function SparkleStar({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={style}
      className={`door-sparkle pointer-events-none absolute ${className || ''}`}
    >
      <path
        d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
        fill="currentColor"
      />
    </svg>
  )
}

function DoorTile({
  spec,
  calendar,
  opened,
  forceUnlockAll,
  highlightRole,
  opening,
  shaking,
  onClick,
}: {
  spec: BentoTileSpec
  calendar: AdventCalendar
  opened: boolean
  forceUnlockAll?: boolean
  highlightRole: 'ready' | 'upcoming' | null
  opening: boolean
  shaking: boolean
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void
}) {
  const theme = THEMES[calendar.theme] ?? THEMES.burgundy
  const variant = theme.doorVariants[spec.variantIndex]
  const door = calendar.doors[spec.day]
  const filled = isDoorFilled(door)
  const { unlocked, isToday, daysLeft } = isDoorUnlocked(calendar, spec.day, { forceUnlockAll })
  const isStar = spec.day === 24

  // Deterministic staggered delays so boxes shimmer organically like warm fairy lights
  const sheenDelay = `${((spec.day * 1.17) % 6.8).toFixed(2)}s`
  const sparkleDelayA = `${((spec.day * 0.73) % 3.6).toFixed(2)}s`
  const sparkleDelayB = `${(((spec.day + 5) * 0.91) % 3.6).toFixed(2)}s`
  const sparkleColor = spec.variantIndex < 2 ? 'text-[#fff4cc]' : 'text-[#d4a038]'

  // Responsive placement: on desktop lg: use exact Bento 8x4 coordinates; on mobile use clean responsive grid
  const desktopStyle: React.CSSProperties = {
    ['--col-start' as string]: spec.colStart,
    ['--col-span' as string]: spec.colSpan,
    ['--row-start' as string]: spec.rowStart,
    ['--row-span' as string]: spec.rowSpan,
  }

  const isHighlightedNext = highlightRole !== null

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
        unlocked ? 'cursor-pointer hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98]' : 'cursor-not-allowed opacity-92',
        opening
          ? 'z-30'
          : isHighlightedNext
            ? 'z-20 animate-next-door'
            : isToday && unlocked && !opened
              ? 'animate-glow-pulse'
              : '',
        shaking ? 'animate-shake' : '',
      ].join(' ')}
    >
      {/* Golden inner light revealed behind the swinging 3D door */}
      {opening && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-[14px]"
          style={{
            background: 'radial-gradient(circle at 50% 50%, #fff7d6 0%, #fecd65 55%, #b8893d 100%)',
          }}
        />
      )}

      <div className={`h-full w-full ${opening ? 'animate-door-swing' : ''}`}>
      {opened && filled ? (
        <div
          className="relative h-full w-full rounded-[14px] p-[2px]"
          style={{
            background: `linear-gradient(135deg, ${theme.goldSoft}, ${theme.gold})`,
          }}
        >
          <OpenedDoorPreview door={door} day={spec.day} isStar={isStar} />
          <span className="door-sheen-bar opacity-40" style={{ animationDelay: sheenDelay }} aria-hidden="true" />
        </div>
      ) : isStar ? (
        /* Day 24 · LA ESTRELLA golden showcase card */
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] p-4 sm:p-5"
          style={{
            background: 'linear-gradient(135deg, #f5e09f 0%, #dfb964 52%, #c9993c 100%)',
            boxShadow: 'inset 0 0 0 2px rgba(255, 246, 214, 0.75), 0 12px 30px -12px rgba(0,0,0,0.45)',
          }}
        >
          {/* Metallic golden sweep + sparkles */}
          <span
            aria-hidden="true"
            className={`door-sheen-bar ${highlightRole === 'ready' ? 'door-sheen-fast' : ''}`}
            style={{ animationDelay: '0.6s' }}
          />
          <SparkleStar className="top-6 left-1/2 h-4 w-4 text-[#fffdf2]" style={{ animationDelay: sparkleDelayA }} />
          <SparkleStar className="bottom-10 left-1/3 h-3 w-3 text-[#fff7d1]" style={{ animationDelay: sparkleDelayB }} />

          <div className="relative z-10 flex items-start justify-between">
            <span className="font-serif-display text-4xl font-medium leading-none text-[#2c1506] sm:text-5xl">24</span>
            {highlightRole === 'ready' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#5a0d1a] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#fecd65] shadow-sm">
                <Sparkles className="h-3 w-3" /> {isToday ? 'Hoy' : 'Abrir'}
              </span>
            ) : highlightRole === 'upcoming' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fffaf0]/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5a0d1a] shadow-sm">
                <Lock className="h-3 w-3" /> {daysLeft === 1 ? 'Mañana' : 'Próxima'}
              </span>
            ) : isToday ? (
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

          <p className="relative z-10 text-[11px] font-bold uppercase tracking-[0.16em] text-[#4b280b]/85">La estrella</p>
        </div>
      ) : (
        /* Gift-wrapped door 1..23 */
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] p-2.5"
          style={{
            backgroundColor: variant.bg,
            color: variant.text,
            boxShadow: isHighlightedNext
              ? `inset 0 0 0 2px #fecd65, 0 10px 24px -8px rgba(0,0,0,0.5)`
              : `inset 0 0 0 1.5px ${theme.gold}88, 0 8px 18px -10px rgba(0,0,0,0.45)`,
          }}
        >
          {/* Ambient staggered diagonal sheen */}
          <span
            aria-hidden="true"
            className={`door-sheen-bar ${highlightRole === 'ready' ? 'door-sheen-fast' : ''}`}
            style={{ animationDelay: highlightRole === 'ready' ? '0.2s' : sheenDelay }}
          />

          {/* Delicate twinkling starlight sparkles */}
          <SparkleStar
            className={`top-2 left-2.5 h-3 w-3 ${sparkleColor}`}
            style={{ animationDelay: sparkleDelayA }}
          />
          {(spec.day % 2 === 0 || isHighlightedNext) && (
            <SparkleStar
              className={`right-2.5 bottom-2.5 h-2.5 w-2.5 ${sparkleColor}`}
              style={{ animationDelay: sparkleDelayB }}
            />
          )}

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

          {/* Top-right indicator: highlighted badge / lock / dot */}
          <div className="relative z-10 flex justify-end">
            {highlightRole === 'ready' ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#fecd65] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#1c1b1b] shadow-sm">
                <Sparkles className="h-2.5 w-2.5" /> {isToday ? 'Hoy' : 'Abrir'}
              </span>
            ) : highlightRole === 'upcoming' ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#fffaf0] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#5a0d1a] shadow-sm">
                <Lock className="h-2.5 w-2.5" /> {daysLeft === 1 ? 'Mañana' : 'Próxima'}
              </span>
            ) : !unlocked ? (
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
      </div>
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
  const [openingDay, setOpeningDay] = useState<number | null>(null)
  const [lockedToast, setLockedToast] = useState<string | null>(null)
  const openingTimerRef = useRef<number | null>(null)
  const openedSet = new Set(openedDays)

  // Determine the single protagonist door to gently pulse so the recipient spots it immediately:
  // 1) Today's door if unlocked & not opened yet
  // 2) Else the earliest unlocked door not opened yet (e.g. Door 1, then Door 2, etc.)
  // 3) Else the nearest upcoming locked door (tomorrow / next day)
  let highlightedDay: number | null = null
  let highlightKind: 'ready' | 'upcoming' | null = null

  for (let d = 1; d <= 24; d++) {
    const st = isDoorUnlocked(calendar, d, { forceUnlockAll })
    if (st.unlocked && st.isToday && !openedSet.has(d)) {
      highlightedDay = d
      highlightKind = 'ready'
      break
    }
  }
  if (highlightedDay === null) {
    for (let d = 1; d <= 24; d++) {
      const st = isDoorUnlocked(calendar, d, { forceUnlockAll })
      if (st.unlocked && !openedSet.has(d)) {
        highlightedDay = d
        highlightKind = 'ready'
        break
      }
    }
  }
  if (highlightedDay === null) {
    for (let d = 1; d <= 24; d++) {
      const st = isDoorUnlocked(calendar, d, { forceUnlockAll })
      if (!st.unlocked) {
        highlightedDay = d
        highlightKind = 'upcoming'
        break
      }
    }
  }

  const handleTileClick = (day: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openingDay !== null) return
    const status = isDoorUnlocked(calendar, day, { forceUnlockAll })
    if (!status.unlocked) {
      playLockedTap()
      setShakingDay(day)
      const dayLabel = formatDoorShortDate(calendar, day)
      setLockedToast(
        `La puerta ${day} se abre el ${dayLabel} (faltan ${status.daysLeft} ${status.daysLeft === 1 ? 'día' : 'días'}).`,
      )
      window.setTimeout(() => setShakingDay(null), 500)
      window.setTimeout(() => setLockedToast(null), 3200)
      return
    }

    const rect = e.currentTarget.getBoundingClientRect()
    const originX = (rect.left + rect.width / 2) / window.innerWidth
    const originY = (rect.top + rect.height / 2) / window.innerHeight
    const isStar = day === 24

    playDoorOpenChime(isStar)

    if (isStar) {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { x: originX, y: originY },
        colors: ['#fecd65', '#b3122e', '#ffffff', '#e6c27a', '#2c8a57'],
      })
    } else {
      // Subtle golden sparkle burst right from the opened gift box
      confetti({
        particleCount: 28,
        spread: 58,
        startVelocity: 24,
        scalar: 0.78,
        ticks: 95,
        origin: { x: originX, y: originY },
        colors: ['#fecd65', '#fff4cc', '#e6c27a', '#ffffff'],
      })
    }

    // If already opened before, open modal right away; if first swing, play 3D door swing!
    if (openedSet.has(day)) {
      onOpenDoor(day)
      return
    }

    setOpeningDay(day)
    if (openingTimerRef.current) window.clearTimeout(openingTimerRef.current)
    openingTimerRef.current = window.setTimeout(() => {
      setOpeningDay(null)
      onOpenDoor(day)
    }, 340)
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
            highlightRole={spec.day === highlightedDay ? highlightKind : null}
            opening={openingDay === spec.day}
            shaking={shakingDay === spec.day}
            onClick={(e) => handleTileClick(spec.day, e)}
          />
        ))}
      </div>

      {/* Locked door toast notification */}
      {lockedToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#fecd65]/60 bg-[#1c1b1b]/95 px-5 py-2.5 text-center text-sm font-semibold text-[#f9f8f6] shadow-xl backdrop-blur-md"
        >
          {lockedToast}
        </div>
      )}
    </div>
  )
}
