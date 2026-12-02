import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Trash2, Upload } from 'lucide-react'
import type { MediaAsset } from '../types/advent'
import { useResolvedMediaUrl } from '../services/mediaDb'

interface VoiceRecorderProps {
  value?: MediaAsset | null
  uploading: boolean
  onSaveBlob: (blob: Blob, fileName: string) => Promise<void>
  onRemove: () => Promise<void>
}

export function VoiceRecorder({ value, uploading, onSaveBlob, onRemove }: VoiceRecorderProps) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)
  const resolvedUrl = useResolvedMediaUrl(value?.url)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const startRecording = async () => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Tu navegador no permite grabar micrófono aquí. Puedes subir un archivo de audio.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : ''
      const recorderOptions: MediaRecorderOptions = {
        audioBitsPerSecond: 48000, // ~350 KB/min: crystal-clear voice, minimal storage
      }
      if (mimeType) recorderOptions.mimeType = mimeType
      const recorder = new MediaRecorder(stream, recorderOptions)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        if (blob.size > 0) {
          const ext = blob.type.includes('mp4') ? 'm4a' : 'webm'
          await onSaveBlob(blob, `nota-de-voz.${ext}`)
        }
      }
      recorder.start()
      mediaRecorderRef.current = recorder
      setSeconds(0)
      setRecording(true)
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= 180) {
            stopRecording()
            return 180
          }
          return s + 1
        })
      }, 1000)
    } catch {
      setError('No se pudo acceder al micrófono. Revisa los permisos del navegador o sube un audio.')
    }
  }

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    setRecording(false)
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${String(s).padStart(2, '0')}`
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 8 * 1024 * 1024) {
      setError('El audio supera los 8 MB recomendados (máx. ~3 minutos).')
      return
    }
    setError(null)
    await onSaveBlob(file, file.name)
    e.target.value = ''
  }

  return (
    <div className="rounded-xl border border-[#ecdfd2] bg-[#fbf6ef] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#7d625b]">Nota de voz / Audio</p>
        {value?.url && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#9b1028] hover:bg-[#fbe9e3]"
          >
            <Trash2 className="h-3.5 w-3.5" /> Quitar
          </button>
        )}
      </div>

      {value?.url && resolvedUrl ? (
        <div className="mt-3 space-y-2">
          <audio controls src={resolvedUrl} className="w-full" />
          <p className="text-xs text-[#7d625b]">Guardado: {value.name || 'Nota de voz'}</p>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          {!recording ? (
            <button
              type="button"
              disabled={uploading}
              onClick={startRecording}
              className="inline-flex items-center gap-2 rounded-xl bg-[#b3122e] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#8f1028] disabled:opacity-50"
            >
              <Mic className="h-4 w-4" />
              {uploading ? 'Guardando...' : 'Grabar con micrófono'}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2a1014] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-black"
            >
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
              <Square className="h-3.5 w-3.5 fill-current" />
              Detener ({formatTimer(seconds)})
            </button>
          )}

          {!recording && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#dfcfc0] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#2a1014] transition hover:bg-[#f8f1e9]">
              <Upload className="h-4 w-4" />
              Subir audio
              <input type="file" accept="audio/*" className="hidden" onChange={handleFileChange} disabled={uploading} />
            </label>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-xs font-medium text-[#b3122e]">{error}</p>}
    </div>
  )
}
