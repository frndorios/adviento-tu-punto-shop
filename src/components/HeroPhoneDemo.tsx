import { useMemo, useState } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { createHeroDemoCalendar } from '../data/themes'
import { WrapperArt } from './WrapperArt'
import { DoorModal } from './DoorModal'

const DEMO_DOORS = [1, 2, 3, 24]

export function HeroPhoneDemo() {
  const demoCalendar = useMemo(() => createHeroDemoCalendar(), [])
  const [unwrapped, setUnwrapped] = useState(false)
  const [activeDay, setActiveDay] = useState<number | null>(null)
  const [openedDays, setOpenedDays] = useState<number[]>([])

  const handleOpenDemoDay = (day: number) => {
    setActiveDay(day)
    if (!openedDays.includes(day)) setOpenedDays((prev) => [...prev, day])
  }

  return (
    <div className="flex flex-col items-center">
      {/* Phone Frame */}
      <div
        className="relative w-[300px] overflow-hidden rounded-[44px] border-[8px] border-[#1c070b] bg-[#5a0d1a] text-[#fbf3e8] sm:w-[320px]"
        style={{
          boxShadow:
            '0 0 0 2px #3a1a1f, 0 40px 80px -30px rgba(0,0,0,0.8), 0 0 140px -20px rgba(230,194,122,0.35)',
        }}
      >
        {/* Dynamic island */}
        <div className="mx-auto mt-3 h-5 w-24 rounded-full bg-[#160608]" />

        <div className="flex min-h-[500px] flex-col justify-between px-5 pt-4 pb-6">
          {!unwrapped ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="text-xs text-[#e9cfc4]">Alguien ha preparado algo para ti</p>
              <div className="my-4 animate-float-slow">
                <WrapperArt wrapper="giftbox" className="h-44 w-44" />
              </div>
              <p className="font-serif-display text-3xl text-[#fbf3e8]">
                <span className="italic opacity-90">Para</span> tu persona
              </p>
              <p className="mt-1 text-xs italic text-[#e9cfc4]">De parte de tu nombre</p>

              <button
                type="button"
                onClick={() => setUnwrapped(true)}
                className="mt-6 rounded-full bg-[#fbf3e8] px-7 py-3 text-sm font-extrabold text-[#5a0d1a] shadow-lg transition hover:scale-105 hover:bg-white"
              >
                Abrir mi regalo
              </button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#e6c27a]">Demo interactiva</p>
                  <h3 className="font-serif-display text-xl">Para tu persona</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUnwrapped(false)
                    setOpenedDays([])
                  }}
                  title="Volver a envolver"
                  className="rounded-full bg-white/10 p-2 text-[#e9cfc4] hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-1.5 text-[11px] text-[#e9cfc4]">Toca las puertas brillantes para ver sorpresas reales:</p>

              <div className="mt-3 grid flex-1 grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 24].map((day) => {
                  const isDemo = DEMO_DOORS.includes(day)
                  const isOpened = openedDays.includes(day)
                  const isStar = day === 24
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => isDemo && handleOpenDemoDay(day)}
                      disabled={!isDemo}
                      className={[
                        'relative flex flex-col items-center justify-center rounded-xl p-2 text-center transition',
                        isStar ? 'col-span-3 h-20' : 'h-16',
                        isStar
                          ? 'bg-gradient-to-br from-[#f3dc98] to-[#cfa144] text-[#331605] animate-glow-pulse'
                          : isDemo
                            ? 'bg-[#b8112d] text-[#fbf3e8] animate-glow-pulse hover:scale-[1.03]'
                            : 'bg-white/8 text-white/35 cursor-default',
                      ].join(' ')}
                    >
                      {isStar ? (
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-5 w-5" />
                          <span className="font-serif-display text-2xl font-semibold">24 · La Estrella</span>
                        </div>
                      ) : (
                        <>
                          <span className="text-lg font-extrabold leading-none">{day}</span>
                          {isDemo && (
                            <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-[#f3d68f]">
                              {isOpened ? 'Abierta' : day === 1 ? 'Carta' : day === 2 ? 'Spotify' : 'Vale'}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-[#e9cfc4]">Demo real: abre el regalo y toca las puertas que brillan</p>

      {activeDay !== null && (
        <DoorModal
          calendar={demoCalendar}
          day={activeDay}
          onClose={() => setActiveDay(null)}
        />
      )}
    </div>
  )
}
