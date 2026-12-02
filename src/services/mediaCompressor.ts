/**
 * Client-side automatic media compression before uploading to Supabase / Hostinger / IndexedDB.
 * - Photos: Canvas resize (max 1600px) -> WebP (fallback JPEG) ~80% quality (0 extra downloads, <300ms)
 * - Videos: Lazy-loaded single-thread ffmpeg.wasm (no COOP/COEP headers needed, Spotify/YouTube embeds keep working!)
 *           only runs when video > 6 MB or non-MP4 (e.g. iPhone .MOV); outputs lightweight 720p H.264/AAC MP4.
 */

export interface CompressionResult {
  blob: Blob
  fileName: string
  originalBytes: number
  compressedBytes: number
  savedPercent: number
  wasCompressed: boolean
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function replaceExt(name: string, newExt: string): string {
  const base = name.replace(/\.[^/.]+$/, '')
  return `${base || 'media'}.${newExt}`
}

async function loadImageElement(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('No se pudo leer la imagen.'))
      img.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), mimeType, quality))
}

/**
 * Compresses any photo in the browser to max 1600px longest side, WebP (or JPEG fallback) at ~82% quality.
 * Animated GIFs under 3 MB are kept intact so animation is preserved.
 */
export async function compressImage(
  file: File,
  options?: { maxDimension?: number; quality?: number },
): Promise<CompressionResult> {
  const maxDim = options?.maxDimension ?? 1600
  const quality = options?.quality ?? 0.82
  const originalBytes = file.size

  // Keep small animated GIFs intact
  if (file.type === 'image/gif' && originalBytes <= 3 * 1024 * 1024) {
    return {
      blob: file,
      fileName: file.name,
      originalBytes,
      compressedBytes: originalBytes,
      savedPercent: 0,
      wasCompressed: false,
    }
  }

  let width = 0
  let height = 0
  let drawable: CanvasImageSource
  let cleanup: (() => void) | null = null

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      width = bitmap.width
      height = bitmap.height
      drawable = bitmap
      cleanup = () => bitmap.close()
    } catch {
      const img = await loadImageElement(file)
      width = img.naturalWidth
      height = img.naturalHeight
      drawable = img
    }
  } else {
    const img = await loadImageElement(file)
    width = img.naturalWidth
    height = img.naturalHeight
    drawable = img
  }

  try {
    if (!width || !height) {
      return {
        blob: file,
        fileName: file.name,
        originalBytes,
        compressedBytes: originalBytes,
        savedPercent: 0,
        wasCompressed: false,
      }
    }

    const scale = Math.min(1, maxDim / Math.max(width, height))
    const targetW = Math.max(1, Math.round(width * scale))
    const targetH = Math.max(1, Math.round(height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas no disponible')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(drawable, 0, 0, targetW, targetH)

    // Prefer WebP; fall back to JPEG if browser returns PNG or null
    let outBlob = await canvasToBlob(canvas, 'image/webp', quality)
    let ext = 'webp'
    if (!outBlob || outBlob.type !== 'image/webp') {
      outBlob = await canvasToBlob(canvas, 'image/jpeg', quality)
      ext = 'jpg'
    }

    // If somehow larger than original and no resize happened, keep original
    if (!outBlob || (outBlob.size >= originalBytes && scale === 1)) {
      return {
        blob: file,
        fileName: file.name,
        originalBytes,
        compressedBytes: originalBytes,
        savedPercent: 0,
        wasCompressed: false,
      }
    }

    const savedPercent = Math.max(0, Math.round((1 - outBlob.size / originalBytes) * 100))
    return {
      blob: outBlob,
      fileName: replaceExt(file.name, ext),
      originalBytes,
      compressedBytes: outBlob.size,
      savedPercent,
      wasCompressed: true,
    }
  } finally {
    cleanup?.()
  }
}

// ============================================================================
// VIDEO COMPRESSION (Lazy-loaded single-thread ffmpeg.wasm)
// ============================================================================

const VIDEO_SKIP_THRESHOLD = 6 * 1024 * 1024 // <= 6 MB already MP4/WebM uploads directly
const VIDEO_MAX_INPUT = 120 * 1024 * 1024 // 120 MB safety cap in browser memory
const VIDEO_MAX_FINAL = 20 * 1024 * 1024 // 20 MB server bucket cap

// Singleton FFmpeg instance reused across uploads in the same session
let ffmpegInstance: import('@ffmpeg/ffmpeg').FFmpeg | null = null
let ffmpegLoadingPromise: Promise<import('@ffmpeg/ffmpeg').FFmpeg> | null = null

async function getFFmpeg(onStage?: (stage: string) => void): Promise<import('@ffmpeg/ffmpeg').FFmpeg> {
  if (ffmpegInstance) return ffmpegInstance
  if (ffmpegLoadingPromise) return ffmpegLoadingPromise

  ffmpegLoadingPromise = (async () => {
    onStage?.('Cargando optimizador de vídeo (solo la primera vez)...')
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([import('@ffmpeg/ffmpeg'), import('@ffmpeg/util')])
    const ff = new FFmpeg()
    const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm'
    await ff.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    })
    ffmpegInstance = ff
    return ff
  })().catch((err) => {
    ffmpegLoadingPromise = null
    throw err
  })

  return ffmpegLoadingPromise
}

export async function compressVideo(
  file: File,
  onProgress?: (percent: number, stage: string) => void,
): Promise<CompressionResult> {
  const originalBytes = file.size

  if (originalBytes > VIDEO_MAX_INPUT) {
    throw new Error(
      `El vídeo pesa ${formatBytes(originalBytes)} (máximo 120 MB para comprimir en el navegador). Para vídeos largos, súbelo en oculto a YouTube o Vimeo y pega el enlace abajo.`,
    )
  }

  const isWebFriendly = file.type === 'video/mp4' || file.type === 'video/webm'
  if (isWebFriendly && originalBytes <= VIDEO_SKIP_THRESHOLD) {
    return {
      blob: file,
      fileName: file.name,
      originalBytes,
      compressedBytes: originalBytes,
      savedPercent: 0,
      wasCompressed: false,
    }
  }

  try {
    onProgress?.(5, 'Preparando compresión de vídeo...')
    const ff = await getFFmpeg((stage) => onProgress?.(12, stage))
    const { fetchFile } = await import('@ffmpeg/util')

    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4'
    const inputName = `in_${Date.now()}.${ext}`
    const outputName = `out_${Date.now()}.mp4`

    const progressHandler = ({ progress }: { progress: number }) => {
      const pct = Math.min(95, Math.max(15, Math.round(15 + progress * 80)))
      onProgress?.(pct, `Optimizando vídeo a 720p (${pct}%)...`)
    }
    ff.on('progress', progressHandler)

    try {
      onProgress?.(15, 'Leyendo archivo de vídeo...')
      await ff.writeFile(inputName, await fetchFile(file))

      // Scale longest side <= 1280px (720p), ensure even dimensions for H.264, faststart for instant playback
      await ff.exec([
        '-i',
        inputName,
        '-t',
        '90',
        '-vf',
        "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '28',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '96k',
        '-ac',
        '2',
        outputName,
      ])

      const data = await ff.readFile(outputName)
      const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(String(data))
      const outBlob = new Blob([bytes], { type: 'video/mp4' })

      if (outBlob.size === 0) {
        throw new Error('La compresión produjo un archivo vacío.')
      }

      // Pick the smaller one if original was already compatible and smaller
      const finalBlob = isWebFriendly && originalBytes < outBlob.size ? file : outBlob
      const finalName = finalBlob === file ? file.name : replaceExt(file.name, 'mp4')

      if (finalBlob.size > VIDEO_MAX_FINAL) {
        throw new Error(
          `Incluso comprimido el vídeo pesa ${formatBytes(finalBlob.size)} (límite: 20 MB). Recórtalo a menos de 60 segundos o pégalo desde YouTube/Vimeo.`,
        )
      }

      onProgress?.(100, '¡Vídeo optimizado!')
      const savedPercent = Math.max(0, Math.round((1 - finalBlob.size / originalBytes) * 100))
      return {
        blob: finalBlob,
        fileName: finalName,
        originalBytes,
        compressedBytes: finalBlob.size,
        savedPercent,
        wasCompressed: finalBlob !== file,
      }
    } finally {
      ff.off('progress', progressHandler)
      await ff.deleteFile(inputName).catch(() => {})
      await ff.deleteFile(outputName).catch(() => {})
    }
  } catch (err) {
    // If WASM failed to initialize (e.g. offline/restricted device) and file is small enough, upload directly
    if (isWebFriendly && originalBytes <= VIDEO_MAX_FINAL) {
      return {
        blob: file,
        fileName: file.name,
        originalBytes,
        compressedBytes: originalBytes,
        savedPercent: 0,
        wasCompressed: false,
      }
    }
    throw err instanceof Error
      ? err
      : new Error('No se pudo comprimir este vídeo en tu dispositivo. Prueba uno más corto o pega un enlace de YouTube/Vimeo.')
  }
}
