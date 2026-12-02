# Adviento Libre · Calendario de Adviento Digital (Open Source)

Aplicación web **100% gratuita y de código abierto** para que cualquier persona de tu comunidad cree, personalice y comparta su propio calendario de Adviento digital de 24 puertas.

## Funciones incluidas

- **Autenticación y panel "Mis calendarios"**: registro/inicio de sesión con email y contraseña o enlace mágico.
- **Asistente de creación en 3 pasos**: destinatario y firma, **3 envoltorios animados** (Sobre con sello, Caja de regalo, Puerta con corona) y **4 temas visuales** (Burdeos y Oro, Noche de Invierno, Bosque de Pino, Rosa Terciopelo).
- **Editor de 24 puertas con autoguardado**:
  - 24 ideas diarias inspiradoras (*Usar esta idea*).
  - **6 tipos de recuerdo combinables dentro de la misma puerta**:
    1. Cartas / mensajes con tipografía editorial.
    2. Fotos (con visor ampliado).
    3. Notas de voz (grabación directa desde micrófono del navegador o subida de audio).
    4. Vídeos (subida de archivo MP4/WebM o enlace embebido de YouTube/Vimeo).
    5. Enlaces y **canciones/playlists de Spotify** con reproductor embebido.
    6. **Vales / cupones dorados** canjeables personalizados.
- **Experiencia de destinatario**:
  - Pantalla de envoltorio con efecto de nieve opcional.
  - Protección opcional por **PIN**.
  - Cuadrícula Bento asimétrica de 24 puertas con desbloqueo automático por fecha (o fecha de inicio personalizada / todas abiertas) y **Puerta 24 "La Estrella"** con celebración de confeti.
- **Compartir y recuerdo final (gratis)**:
  - Enlace privado + botón directo a WhatsApp.
  - **Tarjeta regalo imprimible con código QR**.
  - **Recuerdo final en PDF (`/recuerdo`)** día a día con resumen estadístico y códigos QR automáticos para audios, vídeos y canciones.

---

## 1. Probar ahora mismo en tu PC (Modo Local)

Sin configurar nada externo, la app funciona en **Modo Local** guardando cuentas y multimedia en el navegador (`IndexedDB`):

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

---

## 2. Conectar Supabase (gratis, para producción y compartir entre dispositivos)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor**, pega el contenido de [`supabase/schema.sql`](./supabase/schema.sql) y ejecútalo.
   - Esto crea la tabla `advent_calendars`, las políticas RLS y el bucket `adviento-media` para fotos, notas de voz y vídeos.
3. En **Authentication → URL Configuration**, añade la URL de tu subdominio (ej. `https://adviento.tudominio.com`) en *Site URL* y *Redirect URLs*.
4. Copia `.env.example` a `.env` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (desde **Project Settings → API**).

---

## 3. Desplegar en un subdominio de Hostinger

### Opción A: Subir directamente a Hostinger Hosting Compartido
1. Compila la aplicación con tu `.env` de producción:
   ```bash
   npm run build
   ```
2. En el panel de Hostinger (**hPanel**), crea tu subdominio (por ejemplo `adviento.tudominio.com`).
3. Sube todo el contenido de la carpeta `dist/` a la carpeta `public_html/adviento/` (el archivo `public/.htaccess` ya se copia automáticamente a `dist/.htaccess` para que funcionen todas las rutas `/crear`, `/panel`, `/c/...`, `/e/...` sin errores 404).

### Opción B: Conectar tu subdominio de Hostinger a Vercel / Cloudflare Pages
1. Sube este repositorio a GitHub e impórtalo en Vercel o Cloudflare Pages con las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
2. En **Hostinger → Zona DNS**, crea un registro `CNAME` para tu subdominio (ej. `adviento`) apuntando al dominio que te indique Vercel/Cloudflare.

---

## Personalizar marca para tu comunidad

Edita las variables `VITE_BRAND_*` en `.env` o directamente [`src/config/brand.ts`](./src/config/brand.ts).
