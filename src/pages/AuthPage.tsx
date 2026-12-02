import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../config/brand'

type AuthTab = 'login' | 'signup' | 'magic'

export function AuthPage() {
  const { signIn, signUp, signInMagicLink, storageMode } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from || '/panel'

  const [tab, setTab] = useState<AuthTab>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoMessage(null)
    setLoading(true)
    try {
      if (tab === 'login') {
        await signIn(email, password)
        navigate(redirectTo, { replace: true })
      } else if (tab === 'signup') {
        if (password.length < 6) {
          throw new Error('Usa una contraseña de al menos 6 caracteres.')
        }
        const res = await signUp(email, password, name)
        if (res.user) {
          navigate(redirectTo, { replace: true })
        } else if (res.message) {
          setInfoMessage(res.message)
        }
      } else {
        const res = await signInMagicLink(email)
        if (res.user) {
          navigate(redirectTo, { replace: true })
        } else {
          setInfoMessage(res.message)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error al iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#fbf6ef] px-4 py-8 text-[#2a1014]">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7d625b] hover:text-[#2a1014]"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a {BRAND.name}
        </Link>

        <div className="mt-6 rounded-[24px] border border-[#ebd9c5] bg-[#fffdf8] p-6 shadow-lg sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#b07d3a]">Tu cuenta gratuita</p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                storageMode === 'supabase' ? 'bg-[#e8f3ec] text-[#1f5a43]' : 'bg-[#fff4dc] text-[#7a5310]'
              }`}
            >
              {storageMode === 'supabase' ? 'Nube Supabase' : 'Modo Local (Demo)'}
            </span>
          </div>

          <h1 className="font-serif-display mt-2 text-3xl font-medium">
            {tab === 'login' ? 'Bienvenido de vuelta' : tab === 'signup' ? 'Guarda tus calendarios' : 'Entra sin contraseña'}
          </h1>
          <p className="mt-1 text-sm text-[#6b4b45]">
            Así podrás editar tus 24 puertas desde cualquier dispositivo y compartir enlaces personalizados.
          </p>

          {/* Tabs */}
          <div className="mt-5 grid grid-cols-3 rounded-xl bg-[#f3e9de] p-1 text-xs font-bold">
            {(
              [
                { id: 'signup', label: 'Crear cuenta' },
                { id: 'login', label: 'Entrar' },
                { id: 'magic', label: 'Enlace mágico' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id)
                  setError(null)
                  setInfoMessage(null)
                }}
                className={`rounded-lg py-2 transition ${
                  tab === item.id ? 'bg-white text-[#2a1014] shadow-xs' : 'text-[#7d625b] hover:text-[#2a1014]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="text-xs font-bold text-[#5f423e]">Tu nombre (opcional)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Fer"
                  className="mt-1 w-full rounded-xl border border-[#e3d4c3] bg-white px-4 py-3 text-sm focus:border-[#b3122e] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#5f423e]">Correo electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="mt-1 w-full rounded-xl border border-[#e3d4c3] bg-white px-4 py-3 text-sm focus:border-[#b3122e] focus:outline-none"
              />
            </div>

            {tab !== 'magic' && (
              <div>
                <label className="text-xs font-bold text-[#5f423e]">Contraseña</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="mt-1 w-full rounded-xl border border-[#e3d4c3] bg-white px-4 py-3 text-sm focus:border-[#b3122e] focus:outline-none"
                />
              </div>
            )}

            {error && <p className="rounded-xl bg-[#fbe9e3] px-3.5 py-2.5 text-xs font-semibold text-[#9b1028]">{error}</p>}
            {infoMessage && (
              <p className="rounded-xl bg-[#e8f3ec] px-3.5 py-2.5 text-xs font-semibold text-[#1f5a43]">{infoMessage}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#b3122e] py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#8f1028] disabled:opacity-50"
            >
              {tab === 'magic' ? <Mail className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {loading
                ? 'Un momento...'
                : tab === 'login'
                  ? 'Entrar a mis calendarios'
                  : tab === 'signup'
                    ? 'Crear cuenta gratis'
                    : 'Enviar enlace mágico'}
            </button>
          </form>

          {storageMode === 'local' && (
            <div className="mt-5 space-y-3 rounded-2xl border border-[#ebd7ad] bg-[#fff8e8] p-3.5 text-xs text-[#5a3c1a]">
              <div>
                <p className="font-bold">Acceso rápido de prueba (Modo Local):</p>
                <p className="mt-0.5">
                  Correo: <strong className="font-mono">demo@adviento.com</strong> · Clave:{' '}
                  <strong className="font-mono">123456</strong>
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={async () => {
                  setError(null)
                  setLoading(true)
                  try {
                    await signIn('demo@adviento.com', '123456')
                    navigate(redirectTo, { replace: true })
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'No se pudo entrar con el usuario de prueba.')
                  } finally {
                    setLoading(false)
                  }
                }}
                className="w-full rounded-xl bg-[#2a1014] py-2.5 text-xs font-extrabold text-[#fbf3e8] transition hover:bg-black disabled:opacity-50"
              >
                Entrar en 1 toque como Demo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
