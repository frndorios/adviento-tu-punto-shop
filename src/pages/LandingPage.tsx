import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  ChevronDown,
  FileText,
  Gift,
  Heart,
  Image,
  Mail,
  Mic,
  Music,
  Ticket,
  Video,
} from 'lucide-react'
import { BRAND } from '../config/brand'
import { useAuth } from '../context/AuthContext'
import { HeroPhoneDemo } from '../components/HeroPhoneDemo'
import { Snowfall } from '../components/Snowfall'

const CONTENT_TYPES = [
  { icon: Mail, label: 'Unas líneas escritas (cartas y recuerdos)' },
  { icon: Image, label: 'Fotos vuestras en alta calidad' },
  { icon: Mic, label: 'Un audio o nota de voz grabada por ti' },
  { icon: Video, label: 'Un vídeo propio o de YouTube / Vimeo' },
  { icon: Ticket, label: 'Un vale personalizado para canjear' },
  { icon: Music, label: 'Una canción o playlist de Spotify' },
]

const FAQS = [
  {
    q: '¿Necesita descargarse alguna app?',
    a: 'No. Funciona directamente en el navegador de cualquier móvil, tablet u ordenador con internet. Solo abre el enlace o escanea el código QR.',
  },
  {
    q: '¿Y si cierro la página sin terminar?',
    a: 'No pierdes nada: cada cambio se guarda automáticamente en tu cuenta. Puedes volver cuando quieras desde "Mis calendarios" y seguir exactamente donde lo dejaste.',
  },
  {
    q: '¿Hay que rellenar las 24 puertas de golpe?',
    a: 'Para nada. Puedes preparar las primeras puertas hoy, enviárselo ya, e ir rellenando o editando las siguientes hasta la víspera de su fecha.',
  },
  {
    q: '¿Puedo cambiar algo cuando ya lo he enviado?',
    a: 'Sí. Cualquier cambio que hagas en el editor se actualiza al instante en el enlace que ya compartiste.',
  },
  {
    q: '¿Es tarde si empiezo ya en diciembre o quiero usarlo en otra fecha?',
    a: 'Nunca es tarde: las puertas de días anteriores ya estarán disponibles para abrir, y además puedes configurar una fecha de inicio personalizada o dejar todas abiertas si es para un cumpleaños o aniversario.',
  },
  {
    q: '¿Cómo se lo hago llegar?',
    a: 'Con su enlace privado por WhatsApp, correo o mensaje, o imprimiendo gratis la tarjeta regalo con código QR incluida.',
  },
  {
    q: '¿Realmente es gratis? ¿Tiene algún coste oculto?',
    a: 'Es 100% gratuito y de código abierto para toda la comunidad. Incluye las 24 puertas, fotos, notas de voz, vídeos, vales, canciones de Spotify, tarjeta QR imprimible y recuerdo final en PDF sin pagos ni suscripciones.',
  },
  {
    q: '¿Qué queda cuando termina diciembre?',
    a: 'El calendario sigue disponible para volver a abrirlo cuando quiera, y además incluye una vista especial de recuerdo con todo el mes día a día (y códigos QR para audios y canciones) lista para guardar en PDF.',
  },
]

export function LandingPage() {
  const { user, storageMode } = useAuth()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="min-h-screen bg-[#fbf3e8] text-[#2a1014]">
      {/* Top thin festive ribbon */}
      <div className="bg-[#e6c27a] px-4 py-2 text-center text-xs font-semibold text-[#2a1014]">
        <span>100% gratuito y código abierto · </span>
        <strong className="font-extrabold">créalo hoy y compártelo gratis con tu persona especial</strong>
      </div>

      {/* HERO (Deep Burgundy Festive Section) */}
      <div
        className="relative overflow-hidden text-[#fbf3e8]"
        style={{
          background: 'radial-gradient(circle at 25% 20%, #7d1529 0%, #5a0d1a 55%, #37060f 100%)',
        }}
      >
        <Snowfall enabled />

        {/* Header */}
        <header className="relative z-20 mx-auto flex max-w-[1120px] items-center justify-between px-5 py-4">
          <Link to="/" className="font-serif-display text-2xl tracking-tight text-[#fbf3e8]">
            {BRAND.shortPrefix} <span className="italic text-[#f3d68f]">{BRAND.shortAccent}</span>
          </Link>

          <nav className="flex items-center gap-2.5 sm:gap-3">
            {user ? (
              <Link
                to="/panel"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#fbf3e8] transition hover:bg-white/20 sm:text-sm"
              >
                Mis calendarios
              </Link>
            ) : (
              <Link
                to="/auth"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#fbf3e8] transition hover:bg-white/20 sm:text-sm"
              >
                Iniciar sesión
              </Link>
            )}
            <Link
              to="/crear"
              className="rounded-full bg-[#fbf3e8] px-4 py-2 text-xs font-extrabold text-[#5a0d1a] shadow-sm transition hover:bg-white sm:px-5 sm:text-sm"
            >
              Empieza el tuyo
            </Link>
          </nav>
        </header>

        {/* Hero 2-column content */}
        <section className="relative z-20 mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-12 px-5 pt-6 pb-20 lg:grid-cols-12 lg:gap-14 lg:pt-10 lg:pb-24">
          {/* Interactive Phone Demo */}
          <div className="order-2 flex justify-center lg:order-1 lg:col-span-5">
            <HeroPhoneDemo />
          </div>

          {/* Copy & CTAs */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e6c27a]">
              Calendario de Adviento digital · Hecho por ti
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#fbf3e8] sm:text-5xl lg:text-[54px]">
              Escóndele <span className="highlight-mark-dark">un recuerdo</span> en cada día hasta Navidad
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e9cfc4] sm:text-lg">
              Cartas, fotos, notas de voz, vídeos, vales o vuestra canción de Spotify repartidos en 24 puertas. Se
              desbloquea una por fecha y la abre en su móvil, sin descargar nada.
            </p>

            {/* Primary CTA */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/crear"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#fffaf0] px-8 py-4 text-base font-extrabold text-[#5a0d1a] shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
              >
                <Gift className="h-5 w-5 text-[#b3122e]" />
                Empieza el tuyo gratis
              </Link>
              <Link
                to={user ? '/panel' : '/auth'}
                className="inline-flex items-center justify-center rounded-2xl border border-[#f3d68f]/35 bg-white/10 px-6 py-4 text-sm font-bold text-[#fbf3e8] transition hover:bg-white/15"
              >
                {user ? 'Ir a mis calendarios' : 'Ya tengo cuenta →'}
              </Link>
            </div>

            {/* Free Community Badges */}
            <div className="mt-7 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#f3d68f]/25 bg-white/8 p-4 backdrop-blur-xs">
                <p className="text-2xl font-extrabold text-[#f3d68f]">0 €</p>
                <p className="mt-0.5 text-xs text-[#e9cfc4]">Para prepararlo y compartirlo sin límites</p>
              </div>
              <div className="rounded-2xl border border-[#f3d68f]/25 bg-white/8 p-4 backdrop-blur-xs">
                <p className="text-2xl font-extrabold text-[#fbf3e8]">Código abierto</p>
                <p className="mt-0.5 text-xs text-[#e9cfc4]">
                  {storageMode === 'supabase'
                    ? 'Cuentas reales y enlaces privados en la nube'
                    : 'Listo para probar ya y desplegar en tu web'}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#e9cfc4]">
              <span>✦ Montado en 10 minutos</span>
              <span>✦ Todo desde el móvil o PC</span>
              <span>✦ Lo sigues otro día</span>
              <span>✦ Tarjeta QR y PDF incluidos</span>
            </div>
          </div>
        </section>

        {/* Smooth curved wave transition to warm parchment */}
        <div className="h-8 rounded-t-[32px] bg-[#fbf3e8]" />
      </div>

      {/* SECTION 2: HOW IT WORKS + 6 CONTENT TYPES */}
      <section className="mx-auto max-w-[1040px] px-5 py-14 sm:py-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Timeline */}
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#2a1014] sm:text-[40px] sm:leading-tight">
              Del primer clic <span className="highlight-mark">al día 24</span>
            </h2>
            <p className="mt-2 text-sm text-[#5f423e]">Esto es lo que pasa a partir de hoy.</p>

            <ol className="relative mt-8 space-y-8 border-l-2 border-dashed border-[#dcc8b2] pl-7">
              <li className="relative">
                <span className="absolute -left-[35px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#b3122e] bg-[#fbf3e8]" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#b3122e]">Hoy</p>
                <h3 className="mt-1 text-xl font-extrabold text-[#2a1014]">Lo montas en un rato</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5f423e]">
                  Crea tu cuenta gratuita, escribe su nombre, elige envoltorio y tema, y rellena las primeras puertas.
                  Cada cambio se guarda automáticamente para que puedas seguir otro día.
                </p>
              </li>

              <li className="relative">
                <span className="absolute -left-[35px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#b3122e] bg-[#fbf3e8]" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#b3122e]">Cuando quieras</p>
                <h3 className="mt-1 text-xl font-extrabold text-[#2a1014]">Compartes su enlace privado</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5f423e]">
                  Envíalo por WhatsApp, por mensaje o impreso en una tarjeta regalo con código QR. Antes de ver el
                  calendario tendrá que quitarle el envoltorio (y el PIN si decides ponerle uno).
                </p>
              </li>

              <li className="relative">
                <span className="absolute -left-[35px] top-0.5 flex h-4 w-4 rotate-45 items-center justify-center bg-[#d7a94f]" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#b07d3a]">Del 1 al 24</p>
                <h3 className="mt-1 text-xl font-extrabold text-[#2a1014]">Lo va descubriendo día a día</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5f423e]">
                  A medianoche se desbloquea la puerta de esa fecha; las demás siguen con candado. Tú puedes seguir
                  rellenando las que faltan hasta la víspera. La puerta 24 es la más grande y se abre con fiesta en
                  pantalla. Al final queda un PDF con todo el mes.
                </p>
              </li>
            </ol>
          </div>

          {/* Dark Burgundy "Con qué se rellena" card */}
          <div className="lg:col-span-5 lg:mt-16">
            <div className="rounded-[24px] bg-[#5a0d1a] p-7 text-[#fbf3e8] shadow-xl">
              <h3 className="text-xl font-extrabold">Con qué se rellena</h3>
              <p className="mt-1 text-xs text-[#e9cfc4]">Puedes combinar varios recuerdos dentro de la misma puerta.</p>

              <ul className="mt-5 space-y-3.5">
                {CONTENT_TYPES.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.label} className="flex items-center gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3d68f]/15 text-[#f3d68f]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-medium text-[#fbf3e8]">{item.label}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 100% FREE COMMUNITY CARD */}
      <section className="mx-auto max-w-[600px] px-5 py-8">
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#2a1014] sm:text-[40px]">
          Todo incluido, <span className="highlight-mark">siempre gratis</span>
        </h2>

        <div className="mt-7 rounded-[24px] border border-[#ebd9c5] bg-[#fffdf8] p-6 shadow-lg sm:p-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#efe2d3] bg-[#fbf6ef] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7d625b]">Mientras lo preparas</p>
              <p className="mt-1 text-3xl font-extrabold text-[#2a1014]">0 €</p>
              <p className="mt-1 text-xs text-[#5f423e]">Créalo, edítalo y pruébalo cuantas veces quieras.</p>
            </div>
            <div className="rounded-2xl border border-[#e6c27a] bg-[#fbf0d6] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8c611e]">Cuando lo compartes</p>
              <p className="mt-1 text-3xl font-extrabold text-[#2a1014]">0 €</p>
              <p className="mt-1 text-xs text-[#5f423e]">Gratis para nuestra comunidad. Sin cuotas ni límites.</p>
            </div>
          </div>

          <ul className="mt-6 space-y-2.5 text-sm text-[#2a1014]">
            {[
              '24 puertas combinables: cartas, fotos, notas de voz, vídeos, vales y Spotify',
              '3 envoltorios animados y 4 temas visuales personalizables',
              'Enlace privado con opción de PIN y tarjeta regalo imprimible con QR',
              'Funciona en cualquier móvil con internet sin descargar nada',
              'De regalo al final: álbum recuerdo en PDF con códigos QR para audios y enlaces',
            ].map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#b07d3a]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <Link
            to="/crear"
            className="mt-7 flex w-full items-center justify-center rounded-2xl bg-[#8f1028] py-4 text-base font-extrabold text-[#fffaf0] shadow-md transition hover:bg-[#700c1f]"
          >
            Empieza el tuyo ahora
          </Link>
        </div>
      </section>

      {/* SECTION 4: FAQ */}
      <section className="mx-auto max-w-[680px] px-5 py-14">
        <h2 className="text-3xl font-extrabold tracking-tight text-[#2a1014] sm:text-[38px]">
          Lo que más nos preguntan
        </h2>

        <div className="mt-6 divide-y divide-[#e5d5c3] border-y border-[#e5d5c3]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-base font-bold text-[#2a1014] transition hover:text-[#8f1028]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#8f1028] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && <p className="pb-4 text-sm leading-relaxed text-[#5f423e]">{item.a}</p>}
              </div>
            )
          })}
        </div>
      </section>

      {/* SECTION 5: FINAL POSTCARD CTA */}
      <section className="mx-auto max-w-[640px] px-5 pt-4 pb-16">
        <div className="relative rounded-[24px] border-2 border-dashed border-[#d9be93] bg-[#fffdf8] p-8 shadow-md sm:p-10">
          {/* Stamp 24 */}
          <div className="absolute top-6 right-6 flex h-14 w-12 items-center justify-center rounded-md bg-[#8f1028] font-serif-display text-xl font-bold text-[#fbf3e8] shadow-sm outline-2 outline-dashed outline-[#fbf3e8] -outline-offset-4">
            24
          </div>

          <h2 className="max-w-sm pr-16 text-3xl font-extrabold leading-tight text-[#2a1014] sm:pr-0 sm:text-[38px]">
            ¿A quién le vas a <span className="highlight-mark">llenar diciembre?</span>
          </h2>
          <p className="mt-3 text-base text-[#5f423e]">
            Diez minutos hoy. Veinticuatro días de sorpresas para esa persona especial.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/crear"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#8f1028] px-7 py-3.5 text-base font-extrabold text-[#fffaf0] transition hover:bg-[#700c1f]"
            >
              Empieza el tuyo
            </Link>
            <Link
              to="/panel"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#dfcfc0] bg-[#fbf6ef] px-5 py-3.5 text-sm font-bold text-[#2a1014] transition hover:bg-[#f1e5d5]"
            >
              <FileText className="h-4 w-4" /> Mis calendarios
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#5a0d1a] px-5 py-12 text-center text-[#e9cfc4]">
        <p className="font-serif-display text-2xl text-[#fbf3e8]">
          {BRAND.shortPrefix} <span className="italic text-[#f3d68f]">{BRAND.shortAccent}</span>
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs">
          <Heart className="h-3.5 w-3.5 text-[#f3d68f]" /> {BRAND.communityNote} · Licencia MIT
        </p>
        {BRAND.contactEmail && (
          <p className="mt-2 text-xs opacity-80">
            <a href={`mailto:${BRAND.contactEmail}`} className="underline hover:text-white">
              {BRAND.contactEmail}
            </a>
          </p>
        )}
      </footer>
    </div>
  )
}
