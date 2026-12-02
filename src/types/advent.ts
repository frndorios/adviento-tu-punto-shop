export type WrapperStyle = 'envelope' | 'giftbox' | 'door'

export type ThemeId = 'burgundy' | 'midnight' | 'forest' | 'rose'

export type UnlockMode = 'december' | 'all_open' | 'custom_start'

export interface VoucherContent {
  title: string
  subtitle?: string
}

export interface MediaAsset {
  /** Remote HTTPS URL (Supabase) or local IndexedDB key prefixed with `idb:` or data/blob URL */
  url: string
  /** Optional friendly file name */
  name?: string
  /** MIME type if known */
  mimeType?: string
  /** Duration in seconds for audio/video if known */
  durationSec?: number
}

export interface LinkContent {
  url: string
  label?: string
  kind?: 'spotify' | 'youtube' | 'external'
}

export interface DoorContent {
  day: number // 1..24
  message: string
  photo?: MediaAsset | null
  audio?: MediaAsset | null
  video?: MediaAsset | null
  videoUrl?: string | null // YouTube/Vimeo external video URL option
  link?: LinkContent | null
  voucher?: VoucherContent | null
  updatedAt?: string
}

export interface AdventCalendar {
  id: string
  ownerId: string
  shareSlug: string
  recipientName: string
  senderName: string
  wrapper: WrapperStyle
  theme: ThemeId
  year: number
  unlockMode: UnlockMode
  customStartDate?: string | null // YYYY-MM-DD when unlockMode === 'custom_start'
  snowfall: boolean
  pinCode?: string | null // optional 4-digit PIN for private calendars
  doors: Record<number, DoorContent>
  createdAt: string
  updatedAt: string
}

export interface UserAccount {
  id: string
  email: string
  name?: string
}

export function isDoorFilled(door?: DoorContent | null): boolean {
  if (!door) return false
  return Boolean(
    door.message.trim() ||
      door.photo?.url ||
      door.audio?.url ||
      door.video?.url ||
      door.videoUrl?.trim() ||
      door.link?.url?.trim() ||
      door.voucher?.title?.trim(),
  )
}

export function countFilledDoors(doors: Record<number, DoorContent>): number {
  let count = 0
  for (let d = 1; d <= 24; d++) {
    if (isDoorFilled(doors[d])) count++
  }
  return count
}

export function createEmptyDoor(day: number): DoorContent {
  return {
    day,
    message: '',
    photo: null,
    audio: null,
    video: null,
    videoUrl: null,
    link: null,
    voucher: null,
  }
}

export function getDoorUnlockDate(calendar: AdventCalendar, day: number): Date {
  if (calendar.unlockMode === 'custom_start' && calendar.customStartDate) {
    const [y, m, d] = calendar.customStartDate.split('-').map(Number)
    const base = new Date(y, (m || 12) - 1, d || 1, 0, 0, 0, 0)
    base.setDate(base.getDate() + (day - 1))
    return base
  }
  return new Date(calendar.year, 11, day, 0, 0, 0, 0) // December (month index 11)
}

export function formatDoorDateLabel(calendar: AdventCalendar, day: number): string {
  const date = getDoorUnlockDate(calendar, day)
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

export function formatDoorShortDate(calendar: AdventCalendar, day: number): string {
  const date = getDoorUnlockDate(calendar, day)
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
  }).format(date)
}

export function isDoorUnlocked(
  calendar: AdventCalendar,
  day: number,
  options?: { forceUnlockAll?: boolean; now?: Date },
): { unlocked: boolean; isToday: boolean; daysLeft: number; unlockDate: Date } {
  const unlockDate = getDoorUnlockDate(calendar, day)
  const now = options?.now ?? new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffMs = unlockDate.getTime() - todayStart.getTime()
  const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
  const isToday = diffMs === 0

  if (options?.forceUnlockAll || calendar.unlockMode === 'all_open') {
    return { unlocked: true, isToday, daysLeft: 0, unlockDate }
  }
  return {
    unlocked: todayStart.getTime() >= unlockDate.getTime(),
    isToday,
    daysLeft,
    unlockDate,
  }
}
