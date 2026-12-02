import { useState } from 'react'
import { X } from 'lucide-react'
import type { AdventCalendar, ThemeId, UnlockMode, WrapperStyle } from '../types/advent'
import { THEMES, WRAPPERS } from '../data/themes'
import { WrapperArt } from './WrapperArt'

interface CalendarSettingsModalProps {
  calendar: AdventCalendar
  onSave: (patch: {
    recipientName: string
    senderName: string
    wrapper: WrapperStyle
    theme: ThemeId
    year: number
    unlockMode: UnlockMode
    customStartDate: string | null
    snowfall: boolean
  }) => Promise<void>
  onClose: () => void
}

export function CalendarSettingsModal({ calendar, onSave, onClose }: CalendarSettingsModalProps) {
  const [recipientName, setRecipientName] = useState(calendar.recipientName)
  const [senderName, setSenderName] = useState(calendar.senderName)
  const [wrapper, setWrapper] = useState<WrapperStyle>(calendar.wrapper)
  const [theme, setTheme] = useState<ThemeId>(calendar.theme)
  const [year, setYear] = useState(calendar.year)
  const [unlockMode, setUnlockMode] = useState<UnlockMode>(calendar.unlockMode)
  const [customStartDate, setCustomStartDate] = useState(calendar.customStartDate || `${calendar.year}-12-01`)
  const [snowfall, setSnowfall] = useState(calendar.snowfall)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipientName.trim() || !senderName.trim()) return
    setSaving(true)
    try {
      await onSave({
        recipientName: recipientName.trim(),
        senderName: senderName.trim(),
        wrapper,
        theme,
        year,
        unlockMode,
        customStartDate: unlockMode === 'custom_start' ? customStartDate : null,
        snowfall,
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Personalizar calendario"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="animate-modal-in max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[24px] bg-[#fffdf8] p-6 text-[#2a1014] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl font-medium">Personalizar calendario</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f3e9de] text-[#5f423e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Names */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#7d625b]">Su nombre</label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#7d625b]">Tu nombre (firma)</label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e3d4c3] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Wrapper */}
          <div>
            <label className="text-xs font-bold text-[#7d625b]">Envoltorio inicial</label>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {WRAPPERS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWrapper(w.id)}
                  className={`flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                    wrapper === w.id
                      ? 'border-[#b3122e] bg-[#fbe9e3]/70 ring-1 ring-[#b3122e]'
                      : 'border-[#e8dbcc] bg-white hover:bg-[#fbf6ef]'
                  }`}
                >
                  <WrapperArt wrapper={w.id} recipientName={recipientName} className="h-16 w-16" />
                  <span className="mt-1.5 text-xs font-bold">{w.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div>
            <label className="text-xs font-bold text-[#7d625b]">Paleta y ambiente</label>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {Object.values(THEMES).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                    theme === t.id
                      ? 'border-[#b3122e] bg-[#fbe9e3]/60 ring-1 ring-[#b3122e]'
                      : 'border-[#e8dbcc] bg-white hover:bg-[#fbf6ef]'
                  }`}
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded-xl border border-black/10 shadow-inner"
                    style={{ background: t.bgDarkRadial }}
                  />
                  <div>
                    <p className="text-xs font-bold text-[#2a1014]">{t.name}</p>
                    <p className="text-[11px] text-[#7d625b] line-clamp-1">{t.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Unlock Rule */}
          <div className="rounded-2xl border border-[#ecdfd2] bg-[#fbf6ef] p-4">
            <label className="text-xs font-bold text-[#7d625b]">Regla de apertura de puertas</label>
            <div className="mt-2 space-y-2 text-sm">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="radio"
                  name="unlockMode"
                  checked={unlockMode === 'december'}
                  onChange={() => setUnlockMode('december')}
                />
                <span>Clásico: del 1 al 24 de diciembre (una puerta cada medianoche)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="radio"
                  name="unlockMode"
                  checked={unlockMode === 'custom_start'}
                  onChange={() => setUnlockMode('custom_start')}
                />
                <span>Fecha personalizada (24 días seguidos desde la fecha que elijas)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="radio"
                  name="unlockMode"
                  checked={unlockMode === 'all_open'}
                  onChange={() => setUnlockMode('all_open')}
                />
                <span>Todas desbloqueadas (sin candado por fecha)</span>
              </label>
            </div>

            {unlockMode === 'december' && (
              <div className="mt-3 flex items-center gap-3">
                <label className="text-xs font-semibold text-[#7d625b]">Año:</label>
                <input
                  type="number"
                  min={2024}
                  max={2035}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value) || calendar.year)}
                  className="w-24 rounded-lg border border-[#e3d4c3] bg-white px-2.5 py-1 text-sm"
                />
              </div>
            )}

            {unlockMode === 'custom_start' && (
              <div className="mt-3 flex items-center gap-3">
                <label className="text-xs font-semibold text-[#7d625b]">Día 1 empieza el:</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="rounded-lg border border-[#e3d4c3] bg-white px-2.5 py-1 text-sm"
                />
              </div>
            )}
          </div>

          {/* Snowfall */}
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#ecdfd2] bg-white px-4 py-3">
            <span className="text-sm font-semibold">Efecto de nieve cayendo en pantalla</span>
            <input
              type="checkbox"
              checked={snowfall}
              onChange={(e) => setSnowfall(e.target.checked)}
              className="h-4 w-4 accent-[#b3122e]"
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#f3e9de] px-4 py-2.5 text-sm font-bold text-[#2a1014]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#b3122e] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8f1028] disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}
