import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  Gift,
  Heart,
  Image,
  Mail,
  Mic,
  Music,
  Package,
  QrCode,
  ShoppingBag,
  Sparkles,
  Ticket,
  Video,
} from 'lucide-react'
import { BRAND } from '../config/brand'
import { useAuth } from '../context/AuthContext'
import { HeroPhoneDemo } from '../components/HeroPhoneDemo'
import { Snowfall } from '../components/Snowfall'

const CONTENT_TYPES = [
  { icon: Mail, label: 'Cartas, dedicatorias y recuerdos escritos' },
  { icon: Image, label: 'Fotos vuestras (viajes, eventos, cosplay o momentos favoritos)' },
  { icon: Mic, label: 'Notas de voz grabadas al instante por ti' },
  { icon: Video, label: 'Vídeos propios o enlaces de YouTube / Vimeo' },
  { icon: Ticket, label: 'Vales personalizados (una cena, un plan o maratón de anime)' },
  { icon: Music, label: 'Vuestra canción, opening o playlist de Spotify' },
]

const FAQS = [
  {
    q: '¿Cómo se complementa con la Caja de Adviento física de Tu Punto Shop?',
    a: 'Esta experiencia digital está pensada para acompañar cada día de tu Caja de Adviento física. Puedes imprimir la tarjeta con código QR e incluirla dentro de la caja (o enviar el enlace privado) para que cada sorpresa física venga acompañada de una carta, foto, audio, vídeo o canción preparada por ti.',
  },
  {
    q: '¿La persona que lo recibe necesita descargar alguna app?',
    a: 'No. Funciona directamente en el navegador de cualquier móvil, tablet u ordenador con internet. Solo escanea el código QR o toca el enlace.',
  },
  {
    q: '¿Y si cierro la página antes de terminar las 24 puertas?',
    a: 'No pierdes nada: cada cambio se guarda automáticamente en tu cuenta. Puedes volver cuando quieras desde "Mis calendarios" y continuar exactamente donde lo dejaste.',
  },
  {
    q: '¿Hay que rellenar las 24 puertas el mismo día?',
    a: 'No hace falta. Puedes preparar las primeras puertas hoy, entregar tu Caja de Adviento con el QR o enviar el enlace, e ir rellenando o editando las siguientes hasta la víspera de cada fecha.',
  },
  {
    q: '¿Puedo cambiar una puerta después de entregar la tarjeta QR o el enlace?',
    a: 'Sí. El enlace y el código QR siempre apuntan a tu calendario actualizado, así que cualquier ajuste que hagas en el editor se refleja al instante.',
  },
  {
    q: '¿Sirve si lo regalo fuera de diciembre o ya empezado el mes?',
    a: 'Sí. Si empiezas en diciembre, las puertas de días anteriores ya aparecen disponibles. Además, en la configuración puedes elegir una fecha de inicio personalizada o dejar todas las puertas abiertas.',
  },
  {
    q: '¿Qué queda cuando termina diciembre?',
    a: 'El calendario permanece disponible para volver a abrirlo cuando quiera, y además incluye un álbum recuerdo imprimible en PDF con todo el mes día a día (y códigos QR para volver a escuchar notas de voz y canciones).',
  },
]

export function LandingPage() {
  const { user } = useAuth()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="min-h-screen bg-[#f9f8f6] text-[#1c1b1b]">
      {/* Top signature Tu Punto Shop golden ribbon */}
      <div className="bg-[#fecd65] px-4 py-2 text-center text-xs font-semibold text-[#1c1b1b]">
        <span>Experiencia digital exclusiva · </span>
        <strong className="font-extrabold">Incluida con tu Caja de Adviento de Tu Punto Shop</strong>
      </div>

      {/* HERO (Sober Deep Burgundy + Tu Punto Shop Gold & Charcoal Elegance) */}
      <div
        className="relative overflow-hidden text-[#f9f8f6]"
        style={{
          background: 'radial-gradient(circle at 22% 18%, #741426 0%, #520c18 52%, #1c1215 100%)',
        }}
      >
        <Snowfall enabled />

        {/* Header */}
        <header className="relative z-20 mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-5 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={BRAND.logoUrl}
              alt="Tu Punto Shop"
              className="h-8 w-auto brightness-0 invert sm:h-9"
            />
            <span className="hidden h-5 w-px bg-white/25 sm:inline-block" aria-hidden="true" />
            <span className="hidden font-serif-display text-lg italic tracking-tight text-[#fecd65] sm:inline">
              Adviento
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href={BRAND.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-[#f3e6db] transition hover:bg-white/10 hover:text-white md:inline-flex"
            >
              Tienda <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
            </a>
            {user ? (
              <Link
                to="/panel"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#f9f8f6] transition hover:bg-white/20 sm:text-sm"
              >
                Mis calendarios
              </Link>
            ) : (
              <Link
                to="/auth"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#f9f8f6] transition hover:bg-white/20 sm:text-sm"
              >
                Iniciar sesión
              </Link>
            )}
            <Link
              to="/crear"
              className="rounded-full bg-[#fecd65] px-4 py-2 text-xs font-extrabold text-[#1c1b1b] shadow-sm transition hover:bg-[#ffd982] sm:px-5 sm:text-sm"
            >
              Preparar el mío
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
            <p className="inline-flex items-center gap-2 rounded-full border border-[#fecd65]/35 bg-black/20 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#fecd65]">
              <Sparkles className="h-3.5 w-3.5" /> Complemento digital · Caja de Adviento
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#f9f8f6] sm:text-5xl lg:text-[52px]">
              Acompaña cada día de tu caja con <span className="highlight-mark-dark">un recuerdo único</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e9d8cf] sm:text-lg">
              Cartas, fotos, notas de voz, vídeos, vales o vuestra canción favorita de Spotify repartidos en 24 puertas
              digitales. Pensado para llevar tu <strong>Caja de Adviento de Tu Punto Shop</strong> a otro nivel y
              abrirse desde cualquier móvil, sin descargar nada.
            </p>

            {/* Primary CTA */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/crear"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#fecd65] px-8 py-4 text-base font-extrabold text-[#1c1b1b] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffd982]"
              >
                <Gift className="h-5 w-5" />
                Preparar mi calendario
              </Link>
              <Link
                to={user ? '/panel' : '/auth'}
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 bg-white/10 px-6 py-4 text-sm font-bold text-[#f9f8f6] transition hover:bg-white/15"
              >
                {user ? 'Ir a mis calendarios' : 'Ya tengo cuenta →'}
              </Link>
            </div>

            {/* Box Companion Feature Cards (no pricing, no open-source text) */}
            <div className="mt-7 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#fecd65]/25 bg-black/20 p-4 backdrop-blur-xs">
                <p className="inline-flex items-center gap-2 text-sm font-extrabold text-[#fecd65]">
                  <Package className="h-4 w-4" /> Incluido con tu caja
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#e9d8cf]">
                  El detalle emocional perfecto para acompañar cada sorpresa de tu Caja de Adviento de Tu Punto Shop.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-black/20 p-4 backdrop-blur-xs">
                <p className="inline-flex items-center gap-2 text-sm font-extrabold text-[#f9f8f6]">
                  <QrCode className="h-4 w-4 text-[#fecd65]" /> Tarjeta QR imprimible
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#e9d8cf]">
                  Imprime la tarjeta con QR para guardarla dentro de la caja física o compártela por WhatsApp.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#e9d8cf]">
              <span>✦ Hecho por fans, para fans</span>
              <span>✦ Listo en 10 minutos</span>
              <span>✦ Guardado automático</span>
              <span>✦ Álbum recuerdo en PDF</span>
            </div>
          </div>
        </section>

        {/* Smooth curved wave transition to clean ivory */}
        <div className="h-8 rounded-t-[32px] bg-[#f9f8f6]" />
      </div>

      {/* SECTION 2: HOW IT WORKS + 6 CONTENT TYPES */}
      <section className="mx-auto max-w-[1040px] px-5 py-14 sm:py-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Timeline */}
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8f1028]">Cómo funciona</p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#1c1b1b] sm:text-[40px] sm:leading-tight">
              Del primer clic <span className="highlight-mark">al día 24</span>
            </h2>
            <p className="mt-2 text-sm text-[#574d4a]">
              Diseñado para combinar la emoción de abrir tu caja física con recuerdos hechos a medida.
            </p>

            <ol className="relative mt-8 space-y-8 border-l-2 border-dashed border-[#d9cec0] pl-7">
              <li className="relative">
                <span className="absolute -left-[35px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#8f1028] bg-[#f9f8f6]" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8f1028]">Paso 1 · Hoy</p>
                <h3 className="mt-1 text-xl font-extrabold text-[#1c1b1b]">Personaliza tus 24 puertas</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#574d4a]">
                  Escribe su nombre, elige envoltorio y tema visual, y rellena las primeras puertas con cartas, fotos,
                  notas de voz o vuestro opening favorito. Todo se guarda automáticamente para que puedas seguir otro
                  día.
                </p>
              </li>

              <li className="relative">
                <span className="absolute -left-[35px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#8f1028] bg-[#f9f8f6]" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8f1028]">
                  Paso 2 · Con tu caja
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-[#1c1b1b]">Incluye el QR o envía el enlace</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#574d4a]">
                  Descarga e imprime la tarjeta regalo con código QR para ponerla dentro de tu Caja de Adviento de Tu
                  Punto Shop, o envíale su enlace privado por WhatsApp. Antes de ver las puertas tendrá que quitar el
                  envoltorio.
                </p>
              </li>

              <li className="relative">
                <span className="absolute -left-[35px] top-0.5 flex h-4 w-4 rotate-45 items-center justify-center bg-[#fecd65] ring-2 ring-[#1c1b1b]/15" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#9c7218]">
                  Paso 3 · Del 1 al 24
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-[#1c1b1b]">Dos sorpresas cada día</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#574d4a]">
                  A medianoche se desbloquea la puerta correspondiente para acompañar el regalo del día. Puedes seguir
                  editando las puertas futuras hasta la víspera. El día 24 se abre con celebración y al final queda un
                  álbum recuerdo en PDF.
                </p>
              </li>
            </ol>
          </div>

          {/* Editorial Charcoal Card (#1c1b1b + #fecd65 Tu Punto Shop signature) */}
          <div className="lg:col-span-5 lg:mt-16">
            <div className="rounded-[24px] border border-[#fecd65]/25 bg-[#1c1b1b] p-7 text-[#f9f8f6] shadow-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#fecd65]">6 recuerdos combinables</p>
              <h3 className="mt-1 text-2xl font-extrabold">Con qué se rellena cada puerta</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#cfc6c0]">
                En una misma puerta puedes mezclar texto, foto, audio, vídeo, canción y vale.
              </p>

              <ul className="mt-5 space-y-3.5">
                {CONTENT_TYPES.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.label} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fecd65]/15 text-[#fecd65]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-medium leading-snug text-[#f9f8f6]">{item.label}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PHYSICAL BOX + DIGITAL EXPERIENCE COMPANION (Replaces Pricing) */}
      <section className="mx-auto max-w-[780px] px-5 py-8">
        <div className="overflow-hidden rounded-[26px] border border-[#e5dfd7] bg-white shadow-lg">
          {/* Thin gold top bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#5a0d1a] via-[#fecd65] to-[#1c1b1b]" />

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fecd65]/30 px-3.5 py-1 text-xs font-extrabold text-[#1c1b1b]">
                <Package className="h-3.5 w-3.5" /> Beneficio de tu Caja de Adviento
              </span>
              <img src={BRAND.logoUrl} alt="Tu Punto Shop" className="h-7 w-auto opacity-85" />
            </div>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1c1b1b] sm:text-[36px] sm:leading-tight">
              Un regalo físico en sus manos, <span className="highlight-mark">una historia en su pantalla</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#574d4a] sm:text-base">
              Si adquiriste tu <strong>Caja de Adviento de Tu Punto Shop</strong>, esta experiencia digital es tu
              espacio privado para añadir ese toque personal que convierte cada día de diciembre en un recuerdo
              inolvidable.
            </p>

            <ul className="mt-6 grid grid-cols-1 gap-3 text-sm text-[#1c1b1b] sm:grid-cols-2">
              {[
                '24 puertas combinables con cartas, fotos, voz, vídeos, vales y Spotify',
                '3 envoltorios interactivos (Sobre, Caja de regalo y Puerta navideña)',
                '4 paletas sobrias y elegantes con efecto de nieve opcional',
                'Enlace privado con protección opcional por PIN',
                'Tarjeta regalo con código QR lista para meter dentro de tu caja física',
                'Álbum recuerdo final en PDF con QR para audios y canciones',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1c1b1b] text-[#fecd65]">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span className="leading-snug">{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/crear"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#5a0d1a] px-6 py-4 text-base font-extrabold text-[#f9f8f6] shadow-md transition hover:bg-[#751223]"
              >
                <Gift className="h-5 w-5 text-[#fecd65]" />
                Activar y preparar mi calendario
              </Link>
            </div>

            {/* Subtle store link for visitors who don't have the physical box yet */}
            <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl bg-[#f9f8f6] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-[#1c1b1b]">¿Aún no tienes tu Caja de Adviento física?</p>
                <p className="text-xs text-[#574d4a]">
                  Descubre nuestra Colección Navideña diseñada y fabricada por Tu Punto Shop.
                </p>
              </div>
              <a
                href={BRAND.christmasCollectionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1c1b1b] px-4 py-2.5 text-xs font-extrabold text-[#fecd65] transition hover:bg-black"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Ver Colección Navideña
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: FAQ */}
      <section className="mx-auto max-w-[700px] px-5 py-14">
        <h2 className="text-3xl font-extrabold tracking-tight text-[#1c1b1b] sm:text-[36px]">Preguntas frecuentes</h2>

        <div className="mt-6 divide-y divide-[#e3ddd4] border-y border-[#e3ddd4]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-base font-bold text-[#1c1b1b] transition hover:text-[#751223]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#751223] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && <p className="pb-4 text-sm leading-relaxed text-[#574d4a]">{item.a}</p>}
              </div>
            )
          })}
        </div>
      </section>

      {/* SECTION 5: FINAL POSTCARD CTA */}
      <section className="mx-auto max-w-[680px] px-5 pt-2 pb-16">
        <div className="relative rounded-[24px] border-2 border-dashed border-[#d9c9a8] bg-white p-8 shadow-md sm:p-10">
          {/* Stamp 24 */}
          <div className="absolute top-6 right-6 flex h-14 w-12 items-center justify-center rounded-md bg-[#5a0d1a] font-serif-display text-xl font-bold text-[#fecd65] shadow-sm outline-2 outline-dashed outline-[#fecd65]/75 -outline-offset-4">
            24
          </div>

          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#8f1028]">
            Hecho por fans, para fans
          </p>
          <h2 className="mt-1.5 max-w-md pr-16 text-3xl font-extrabold leading-tight text-[#1c1b1b] sm:pr-0 sm:text-[36px]">
            ¿A quién le vas a <span className="highlight-mark">llenar diciembre?</span>
          </h2>
          <p className="mt-3 text-base text-[#574d4a]">
            Diez minutos hoy. Veinticuatro días de sorpresas inolvidables junto a tu Caja de Adviento.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/crear"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#5a0d1a] px-7 py-3.5 text-base font-extrabold text-[#f9f8f6] transition hover:bg-[#751223]"
            >
              Preparar mi calendario
            </Link>
            <Link
              to="/panel"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#dfd8ce] bg-[#f9f8f6] px-5 py-3.5 text-sm font-bold text-[#1c1b1b] transition hover:bg-[#efeae2]"
            >
              <FileText className="h-4 w-4" /> Mis calendarios
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER (Editorial Charcoal #1c1b1b · Tu Punto Shop) */}
      <footer className="bg-[#1c1b1b] px-5 py-12 text-[#cfc6c0]">
        <div className="mx-auto flex max-w-[1040px] flex-col items-center text-center">
          <a href={BRAND.storeUrl} target="_blank" rel="noopener noreferrer" className="inline-block">
            <img src={BRAND.logoUrl} alt="Tu Punto Shop" className="h-9 w-auto brightness-0 invert" />
          </a>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#fecd65]">
            <Heart className="h-3.5 w-3.5 fill-current" /> Hecho por fans, para fans · Cúcuta, Colombia
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-[#e6dfd8]">
            <a href={BRAND.storeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#fecd65]">
              Tienda oficial
            </a>
            <a
              href={BRAND.christmasCollectionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#fecd65]"
            >
              Colección Navideña
            </a>
            <a href={BRAND.aboutUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#fecd65]">
              Sobre Nosotros
            </a>
            <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#fecd65]">
              Instagram (@tupuntoshop1)
            </a>
            <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#fecd65]">
              WhatsApp
            </a>
          </div>

          <p className="mt-6 text-[11px] text-[#8f8782]">
            © {new Date().getFullYear()} Tu Punto Shop · Experiencia Digital de Adviento
          </p>
        </div>
      </footer>
    </div>
  )
}
