import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Copy, Edit3, Eye, FileText, Gift, LogOut, Plus, Share2, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../config/brand'
import { THEMES } from '../data/themes'
import { countFilledDoors, type AdventCalendar } from '../types/advent'
import * as repo from '../services/repository'
import { ShareModal } from '../components/ShareModal'

export function DashboardPage() {
  const { user, loading: authLoading, signOut, storageMode } = useAuth()
  const navigate = useNavigate()
  const [calendars, setCalendars] = useState<AdventCalendar[]>([])
  const [loading, setLoading] = useState(true)
  const [sharingCalendar, setSharingCalendar] = useState<AdventCalendar | null>(null)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const list = await repo.listMyCalendars(user.id)
      setCalendars(list)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { state: { from: '/panel' }, replace: true })
      return
    }
    if (user) load()
  }, [authLoading, user, navigate, load])

  const handleDuplicate = async (cal: AdventCalendar) => {
    if (!user) return
    await repo.duplicateCalendar(cal, user.id)
    await load()
  }

  const handleDelete = async (cal: AdventCalendar) => {
    if (!window.confirm(`¿Eliminar el calendario "Para ${cal.recipientName}"? Esta acción no se puede deshacer.`)) {
      return
    }
    await repo.deleteCalendar(cal.id)
    await load()
  }

  const handleUpdatePin = async (pin: string | null) => {
    if (!sharingCalendar) return
    const updated = await repo.updateCalendar(sharingCalendar.id, { pinCode: pin })
    setSharingCalendar(updated)
    setCalendars((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf6ef] text-sm font-semibold text-[#7d625b]">
        Cargando tu espacio...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf6ef] text-[#2a1014]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#eadbcc] bg-[#fbf6ef]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={BRAND.logoUrl} alt="Tu Punto Shop" className="h-7 w-auto" />
            <span className="hidden h-4 w-px bg-[#dfd3c4] sm:inline-block" aria-hidden="true" />
            <span className="hidden font-serif-display text-lg italic text-[#8f1028] sm:inline">Adviento</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-[#7d625b] sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={async () => {
                await signOut()
                navigate('/')
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3d4c3] bg-white px-3 py-2 text-xs font-bold text-[#5f423e] hover:bg-[#f3e9de]"
            >
              <LogOut className="h-3.5 w-3.5" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b07d3a]">Tu espacio personal</p>
            <h1 className="font-serif-display mt-1 text-3xl font-medium sm:text-4xl">Mis calendarios</h1>
          </div>

          <Link
            to="/crear"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#b3122e] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#8f1028]"
          >
            <Plus className="h-4 w-4" /> Crear nuevo calendario
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[1, 2].map((n) => (
              <div key={n} className="h-48 animate-pulse rounded-[22px] bg-[#efe5d8]" />
            ))}
          </div>
        ) : calendars.length === 0 ? (
          <div className="mt-10 rounded-[24px] border-2 border-dashed border-[#dfd0be] bg-[#fffdf8] px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fbe9e3] text-[#b3122e]">
              <Gift className="h-7 w-7" />
            </div>
            <h2 className="font-serif-display mt-4 text-2xl font-medium">Aún no has creado ningún calendario</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6b4b45]">
              Prepara tu primer calendario de Adviento personalizado con fotos, cartas, notas de voz, vídeos, vales y
              canciones de Spotify.
            </p>
            <Link
              to="/crear"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#b3122e] px-6 py-3.5 text-sm font-extrabold text-white hover:bg-[#8f1028]"
            >
              <Plus className="h-4 w-4" /> Empezar el primero
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {calendars.map((cal) => {
              const filled = countFilledDoors(cal.doors)
              const pct = Math.round((filled / 24) * 100)
              const theme = THEMES[cal.theme] ?? THEMES.burgundy
              return (
                <article
                  key={cal.id}
                  className="overflow-hidden rounded-[22px] border border-[#eadbcc] bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Color top header */}
                  <div
                    className="flex items-center justify-between px-5 py-4"
                    style={{ background: theme.bgDarkRadial, color: theme.textOnDark }}
                  >
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: theme.gold }}>
                        Para · {cal.year}
                      </p>
                      <h2 className="font-serif-display text-2xl">{cal.recipientName}</h2>
                      <p className="text-xs opacity-80">De parte de {cal.senderName}</p>
                    </div>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-xs">
                      {filled} / 24 puertas
                    </span>
                  </div>

                  {/* Progress & actions */}
                  <div className="p-5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f3e9de]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: theme.accent }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#7d625b]">
                      {filled === 24
                        ? '¡Completo! Listo para regalar'
                        : `${24 - filled} puertas pendientes · autoguardado activo`}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        to={`/e/${cal.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#b3122e] px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-[#8f1028]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Editar puertas
                      </Link>
                      <Link
                        to={`/e/${cal.id}/vista`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#f3e9de] px-3.5 py-2.5 text-xs font-bold text-[#2a1014] hover:bg-[#e8d9c7]"
                      >
                        <Eye className="h-3.5 w-3.5" /> Vista previa
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSharingCalendar(cal)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#e8f3ec] px-3.5 py-2.5 text-xs font-bold text-[#1f5a43] hover:bg-[#d5eadc]"
                      >
                        <Share2 className="h-3.5 w-3.5" /> Compartir / QR
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#f3e9de] pt-3 text-xs text-[#7d625b]">
                      <Link
                        to={`/e/${cal.id}/recuerdo`}
                        className="inline-flex items-center gap-1 font-semibold hover:text-[#2a1014]"
                      >
                        <FileText className="h-3.5 w-3.5" /> Recuerdo PDF
                      </Link>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(cal)}
                          className="inline-flex items-center gap-1 font-semibold hover:text-[#2a1014]"
                        >
                          <Copy className="h-3.5 w-3.5" /> Duplicar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cal)}
                          className="inline-flex items-center gap-1 font-semibold text-[#9b1028] hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {sharingCalendar && (
        <ShareModal
          calendar={sharingCalendar}
          storageMode={storageMode}
          onUpdatePin={handleUpdatePin}
          onClose={() => setSharingCalendar(null)}
        />
      )}
    </div>
  )
}
