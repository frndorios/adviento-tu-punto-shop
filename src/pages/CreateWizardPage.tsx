import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../config/brand'
import { THEMES, WRAPPERS } from '../data/themes'
import type { ThemeId, UnlockMode, WrapperStyle } from '../types/advent'
import * as repo from '../services/repository'
import { WrapperArt } from '../components/WrapperArt'

export function CreateWizardPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [recipientName, setRecipientName] = useState('')
  const [senderName, setSenderName] = useState(user?.name || '')
  const [wrapper, setWrapper] = useState<WrapperStyle>('giftbox')
  const [theme, setTheme] = useState<ThemeId>('burgundy')
  const [unlockMode, setUnlockMode] = useState<UnlockMode>('december')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { state: { from: '/crear' }, replace: true })
    }
  }, [authLoading, user, navigate])

  useEffect(() => {
    if (user?.name && !senderName) {
      setSenderName(user.name)
    }
  }, [user, senderName])

  const handleFinish = async () => {
    if (!user) return
    setCreating(true)
    setError(null)
    try {
      const cal = await repo.createCalendar({
        ownerId: user.id,
        recipientName: recipientName.trim(),
        senderName: senderName.trim(),
        wrapper,
        theme,
        year: BRAND.defaultYear,
        unlockMode,
        snowfall: true,
      })
      navigate(`/e/${cal.id}`, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el calendario.')
    } finally {
      setCreating(false)
    }
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf6ef] text-sm font-semibold text-[#7d625b]">
        Preparando asistente...
      </div>
    )
  }

  const activeTheme = THEMES[theme]

  return (
    <div className="min-h-screen bg-[#fbf6ef] px-4 py-8 text-[#2a1014]">
      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between">
          <Link
            to="/panel"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7d625b] hover:text-[#2a1014]"
          >
            <ArrowLeft className="h-4 w-4" /> Mis calendarios
          </Link>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#b07d3a]">Paso {step} de 3</span>
        </div>

        {/* Step progress bar */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 rounded-full transition-colors ${n <= step ? 'bg-[#b3122e]' : 'bg-[#e6d8c8]'}`}
            />
          ))}
        </div>

        {/* STEP 1: Names */}
        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (recipientName.trim() && senderName.trim()) setStep(2)
            }}
            className="mt-8 space-y-5"
          >
            <h1 className="font-serif-display text-4xl font-medium">¿Para quién es?</h1>
            <p className="text-sm text-[#6b4b45]">
              Aparecerá en el envoltorio, en el encabezado del calendario y en la firma de cada puerta.
            </p>

            <div>
              <label htmlFor="recipientName" className="text-sm font-bold text-[#5f423e]">
                Su nombre
              </label>
              <input
                id="recipientName"
                type="text"
                required
                autoFocus
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nombre de tu pareja, amigo, familia…"
                className="mt-1.5 w-full rounded-2xl border border-[#e3d4c3] bg-white px-4 py-3.5 text-lg text-[#2a1014] shadow-xs focus:border-[#b3122e] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="senderName" className="text-sm font-bold text-[#5f423e]">
                Tu nombre (así firmarás)
              </label>
              <input
                id="senderName"
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Tu nombre"
                className="mt-1.5 w-full rounded-2xl border border-[#e3d4c3] bg-white px-4 py-3.5 text-lg text-[#2a1014] shadow-xs focus:border-[#b3122e] focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-[#eadbcc] bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">Desbloqueo de puertas</p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setUnlockMode('december')}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    unlockMode === 'december'
                      ? 'border-[#b3122e] bg-[#fbe9e3]/70 text-[#2a1014]'
                      : 'border-[#e8dbcc] bg-[#fbf6ef] text-[#6b4b45]'
                  }`}
                >
                  <p className="font-bold">1 al 24 de diciembre</p>
                  <p className="mt-0.5 opacity-80">Se abre una puerta cada día</p>
                </button>
                <button
                  type="button"
                  onClick={() => setUnlockMode('all_open')}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    unlockMode === 'all_open'
                      ? 'border-[#b3122e] bg-[#fbe9e3]/70 text-[#2a1014]'
                      : 'border-[#e8dbcc] bg-[#fbf6ef] text-[#6b4b45]'
                  }`}
                >
                  <p className="font-bold">Todas abiertas</p>
                  <p className="mt-0.5 opacity-80">Sin esperar fecha (o para probar)</p>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!recipientName.trim() || !senderName.trim()}
              className="w-full rounded-2xl bg-[#b3122e] py-4 text-base font-extrabold text-white shadow-sm transition hover:bg-[#8f1028] disabled:opacity-45"
            >
              Siguiente
            </button>
          </form>
        )}

        {/* STEP 2: Wrapper */}
        {step === 2 && (
          <div className="mt-8 space-y-6">
            <div>
              <h1 className="font-serif-display text-4xl font-medium">¿Cómo se lo envuelves?</h1>
              <p className="mt-1.5 text-sm text-[#6b4b45]">
                Así se presentará tu regalo en su pantalla antes de abrir las 24 puertas.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {WRAPPERS.map((w) => {
                const selected = wrapper === w.id
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWrapper(w.id)}
                    className={`relative flex flex-col items-center rounded-[22px] border-2 p-5 text-center transition ${
                      selected
                        ? 'border-[#b3122e] bg-white shadow-md'
                        : 'border-[#e8dbcc] bg-white/70 hover:border-[#d3bea7] hover:bg-white'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#b3122e] text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <WrapperArt
                      wrapper={w.id}
                      recipientName={recipientName}
                      accent={activeTheme.accent}
                      gold={activeTheme.gold}
                      className="h-32 w-32"
                    />
                    <span className="mt-3 text-base font-extrabold text-[#2a1014]">{w.label}</span>
                    <span className="mt-1 text-xs text-[#7d625b]">{w.subtitle}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 rounded-2xl bg-[#efe4d6] py-3.5 text-sm font-bold text-[#2a1014] hover:bg-[#e5d5c1]"
              >
                Atrás
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-2/3 rounded-2xl bg-[#b3122e] py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-[#8f1028]"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Theme Palette */}
        {step === 3 && (
          <div className="mt-8 space-y-6">
            <div>
              <h1 className="font-serif-display text-4xl font-medium">Elige el ambiente</h1>
              <p className="mt-1.5 text-sm text-[#6b4b45]">
                Podrás cambiar los colores y el envoltorio en cualquier momento desde el editor.
              </p>
            </div>

            {/* Live mini preview banner */}
            <div
              className="flex flex-col items-center rounded-[24px] p-6 text-center shadow-lg transition-all"
              style={{ background: activeTheme.bgDarkRadial, color: activeTheme.textOnDark }}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: activeTheme.gold }}>
                Vista previa del envoltorio
              </p>
              <div className="my-2">
                <WrapperArt
                  wrapper={wrapper}
                  recipientName={recipientName}
                  accent={activeTheme.accent}
                  gold={activeTheme.gold}
                  className="h-32 w-32"
                />
              </div>
              <p className="font-serif-display text-3xl">
                <span className="italic opacity-90">Para</span> {recipientName}
              </p>
              <p className="text-xs opacity-80">De parte de {senderName}</p>
            </div>

            {/* Theme grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.values(THEMES).map((t) => {
                const selected = theme === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`flex items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition ${
                      selected
                        ? 'border-[#b3122e] bg-white shadow-sm'
                        : 'border-[#e8dbcc] bg-white/75 hover:bg-white'
                    }`}
                  >
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-black/10 shadow-inner"
                      style={{ background: t.bgDarkRadial }}
                    >
                      <span className="h-4 w-4 rounded-full" style={{ backgroundColor: t.gold }} />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[#2a1014]">{t.name}</p>
                      <p className="text-xs text-[#7d625b]">{t.description}</p>
                    </div>
                  </button>
                )
              })}
            </div>

            {error && <p className="rounded-xl bg-[#fbe9e3] px-4 py-3 text-xs font-semibold text-[#9b1028]">{error}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-1/3 rounded-2xl bg-[#efe4d6] py-3.5 text-sm font-bold text-[#2a1014] hover:bg-[#e5d5c1]"
              >
                Atrás
              </button>
              <button
                type="button"
                disabled={creating}
                onClick={handleFinish}
                className="inline-flex w-2/3 items-center justify-center gap-2 rounded-2xl bg-[#b3122e] py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-[#8f1028] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {creating ? 'Creando calendario...' : 'Empezar a rellenar puertas'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
