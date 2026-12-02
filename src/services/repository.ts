import { BRAND } from '../config/brand'
import type {
  AdventCalendar,
  DoorContent,
  MediaAsset,
  ThemeId,
  UnlockMode,
  UserAccount,
  WrapperStyle,
} from '../types/advent'
import { deleteLocalBlob, saveLocalBlob } from './mediaDb'
import { isSupabaseConfigured, supabase } from './supabaseClient'

const LS_USERS = 'adviento_libre_users_v1'
const LS_SESSION = 'adviento_libre_session_v1'
const LS_CALENDARS = 'adviento_libre_calendars_v1'
const LS_OPENED_PREFIX = 'adviento_libre_opened_v1_'

interface StoredLocalUser extends UserAccount {
  passwordHash: string
}

function randomId(length = 16): string {
  const chars = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(length)
    crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => chars[b % chars.length]).join('')
  }
  let out = ''
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

function slugifyName(name: string): string {
  const clean = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 18)
  return `${clean || 'regalo'}-${randomId(8).toLowerCase()}`
}

async function simpleHash(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    const data = new TextEncoder().encode(text)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Safe fallback for non-HTTPS local LAN previews (e.g. http://192.168.x.x)
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`
}

const DEMO_EMAIL = 'demo@adviento.com'
const DEMO_PASS = '123456'

async function ensureDemoLocalUser(): Promise<StoredLocalUser[]> {
  const users = readLocalUsers()
  if (!users.some((u) => u.email === DEMO_EMAIL)) {
    users.push({
      id: 'local_demo_user',
      email: DEMO_EMAIL,
      name: 'Demo',
      passwordHash: await simpleHash(DEMO_PASS),
    })
    writeLocalUsers(users)
  }
  return users
}

function readLocalUsers(): StoredLocalUser[] {
  try {
    return JSON.parse(localStorage.getItem(LS_USERS) || '[]')
  } catch {
    return []
  }
}

function writeLocalUsers(users: StoredLocalUser[]) {
  localStorage.setItem(LS_USERS, JSON.stringify(users))
}

function readLocalCalendars(): AdventCalendar[] {
  try {
    return JSON.parse(localStorage.getItem(LS_CALENDARS) || '[]')
  } catch {
    return []
  }
}

function writeLocalCalendars(cals: AdventCalendar[]) {
  localStorage.setItem(LS_CALENDARS, JSON.stringify(cals))
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

export async function getCurrentUser(): Promise<UserAccount | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return null
    return {
      id: data.user.id,
      email: data.user.email || '',
      name: (data.user.user_metadata?.name as string | undefined) || undefined,
    }
  }
  try {
    const raw = localStorage.getItem(LS_SESSION)
    return raw ? (JSON.parse(raw) as UserAccount) : null
  } catch {
    return null
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  name?: string,
): Promise<{ user: UserAccount | null; message?: string }> {
  const cleanEmail = email.trim().toLowerCase()
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { name: name?.trim() || '' },
        emailRedirectTo: `${window.location.origin}/panel`,
      },
    })
    if (error) throw new Error(error.message)
    if (!data.session) {
      return {
        user: null,
        message: 'Te hemos enviado un correo de confirmación. Ábrelo para activar tu cuenta.',
      }
    }
    return {
      user: {
        id: data.user!.id,
        email: data.user!.email || cleanEmail,
        name: name?.trim(),
      },
    }
  }

  // Local mode
  const users = await ensureDemoLocalUser()
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('Ya existe una cuenta con ese correo. Inicia sesión en la pestaña "Entrar".')
  }
  const newUser: StoredLocalUser = {
    id: `local_${randomId(12)}`,
    email: cleanEmail,
    name: name?.trim() || cleanEmail.split('@')[0],
    passwordHash: await simpleHash(password),
  }
  users.push(newUser)
  writeLocalUsers(users)
  const session: UserAccount = { id: newUser.id, email: newUser.email, name: newUser.name }
  localStorage.setItem(LS_SESSION, JSON.stringify(session))
  return { user: session }
}

export async function signInWithEmail(email: string, password: string): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase()
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    })
    if (error) throw new Error(error.message)
    return {
      id: data.user.id,
      email: data.user.email || cleanEmail,
      name: (data.user.user_metadata?.name as string | undefined) || undefined,
    }
  }

  const users = await ensureDemoLocalUser()
  const found = users.find((u) => u.email === cleanEmail)
  if (!found) {
    throw new Error('No encontramos una cuenta con ese correo. Crea una gratis en "Crear cuenta".')
  }
  const hash = await simpleHash(password)
  const isDemoShortcut = cleanEmail === DEMO_EMAIL && password === DEMO_PASS
  if (!isDemoShortcut && found.passwordHash !== hash) {
    throw new Error('La contraseña no coincide.')
  }
  const session: UserAccount = { id: found.id, email: found.email, name: found.name }
  localStorage.setItem(LS_SESSION, JSON.stringify(session))
  return session
}

export async function signInWithMagicLink(email: string): Promise<{ user: UserAccount | null; message: string }> {
  const cleanEmail = email.trim().toLowerCase()
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: { emailRedirectTo: `${window.location.origin}/panel` },
    })
    if (error) throw new Error(error.message)
    return {
      user: null,
      message: `Hemos enviado un enlace mágico a ${cleanEmail}. Haz clic en él para entrar sin contraseña.`,
    }
  }

  // Local mode: instant passwordless access (creates local profile if needed)
  const users = readLocalUsers()
  let found = users.find((u) => u.email === cleanEmail)
  if (!found) {
    found = {
      id: `local_${randomId(12)}`,
      email: cleanEmail,
      name: cleanEmail.split('@')[0],
      passwordHash: '',
    }
    users.push(found)
    writeLocalUsers(users)
  }
  const session: UserAccount = { id: found.id, email: found.email, name: found.name }
  localStorage.setItem(LS_SESSION, JSON.stringify(session))
  return {
    user: session,
    message: 'Sesión iniciada al instante (Modo Local). Con Supabase conectado, este botón envía un correo real.',
  }
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut()
  }
  localStorage.removeItem(LS_SESSION)
}

// ============================================================================
// CALENDARS CRUD
// ============================================================================

interface SupabaseCalendarRow {
  id: string
  owner_id: string
  share_slug: string
  recipient_name: string
  sender_name: string
  wrapper: WrapperStyle
  theme: ThemeId
  year: number
  unlock_mode: UnlockMode
  custom_start_date: string | null
  snowfall: boolean
  pin_code: string | null
  doors: Record<string, DoorContent>
  created_at: string
  updated_at: string
}

function rowToCalendar(row: SupabaseCalendarRow): AdventCalendar {
  const doors: Record<number, DoorContent> = {}
  if (row.doors && typeof row.doors === 'object') {
    for (const [k, v] of Object.entries(row.doors)) {
      doors[Number(k)] = v
    }
  }
  return {
    id: row.id,
    ownerId: row.owner_id,
    shareSlug: row.share_slug,
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    wrapper: row.wrapper,
    theme: row.theme,
    year: row.year,
    unlockMode: row.unlock_mode,
    customStartDate: row.custom_start_date,
    snowfall: row.snowfall,
    pinCode: row.pin_code,
    doors,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listMyCalendars(userId: string): Promise<AdventCalendar[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('advent_calendars')
      .select('*')
      .eq('owner_id', userId)
      .order('updated_at', { ascending: false })
    if (error) throw new Error(error.message)
    return (data as SupabaseCalendarRow[]).map(rowToCalendar)
  }
  return readLocalCalendars()
    .filter((c) => c.ownerId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getCalendarById(id: string): Promise<AdventCalendar | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('advent_calendars').select('*').eq('id', id).maybeSingle()
    if (error) throw new Error(error.message)
    return data ? rowToCalendar(data as SupabaseCalendarRow) : null
  }
  return readLocalCalendars().find((c) => c.id === id) ?? null
}

export async function getCalendarBySlug(slug: string): Promise<AdventCalendar | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('advent_calendars').select('*').eq('share_slug', slug).maybeSingle()
    if (error) throw new Error(error.message)
    return data ? rowToCalendar(data as SupabaseCalendarRow) : null
  }
  return readLocalCalendars().find((c) => c.shareSlug === slug || c.id === slug) ?? null
}

export interface CreateCalendarInput {
  ownerId: string
  recipientName: string
  senderName: string
  wrapper: WrapperStyle
  theme: ThemeId
  year?: number
  unlockMode?: UnlockMode
  customStartDate?: string | null
  snowfall?: boolean
}

export async function createCalendar(input: CreateCalendarInput): Promise<AdventCalendar> {
  const shareSlug = slugifyName(input.recipientName)
  const year = input.year ?? BRAND.defaultYear
  const unlockMode = input.unlockMode ?? 'december'
  const snowfall = input.snowfall ?? true

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('advent_calendars')
      .insert({
        owner_id: input.ownerId,
        share_slug: shareSlug,
        recipient_name: input.recipientName.trim(),
        sender_name: input.senderName.trim(),
        wrapper: input.wrapper,
        theme: input.theme,
        year,
        unlock_mode: unlockMode,
        custom_start_date: input.customStartDate ?? null,
        snowfall,
        doors: {},
      })
      .select('*')
      .single()
    if (error) throw new Error(error.message)
    return rowToCalendar(data as SupabaseCalendarRow)
  }

  const now = new Date().toISOString()
  const cal: AdventCalendar = {
    id: `cal_${randomId(14)}`,
    ownerId: input.ownerId,
    shareSlug,
    recipientName: input.recipientName.trim(),
    senderName: input.senderName.trim(),
    wrapper: input.wrapper,
    theme: input.theme,
    year,
    unlockMode,
    customStartDate: input.customStartDate ?? null,
    snowfall,
    pinCode: null,
    doors: {},
    createdAt: now,
    updatedAt: now,
  }
  const all = readLocalCalendars()
  all.unshift(cal)
  writeLocalCalendars(all)
  return cal
}

export async function updateCalendar(
  id: string,
  patch: Partial<
    Pick<
      AdventCalendar,
      | 'recipientName'
      | 'senderName'
      | 'wrapper'
      | 'theme'
      | 'year'
      | 'unlockMode'
      | 'customStartDate'
      | 'snowfall'
      | 'pinCode'
      | 'doors'
    >
  >,
): Promise<AdventCalendar> {
  if (isSupabaseConfigured && supabase) {
    const dbPatch: Record<string, unknown> = {}
    if (patch.recipientName !== undefined) dbPatch.recipient_name = patch.recipientName.trim()
    if (patch.senderName !== undefined) dbPatch.sender_name = patch.senderName.trim()
    if (patch.wrapper !== undefined) dbPatch.wrapper = patch.wrapper
    if (patch.theme !== undefined) dbPatch.theme = patch.theme
    if (patch.year !== undefined) dbPatch.year = patch.year
    if (patch.unlockMode !== undefined) dbPatch.unlock_mode = patch.unlockMode
    if (patch.customStartDate !== undefined) dbPatch.custom_start_date = patch.customStartDate
    if (patch.snowfall !== undefined) dbPatch.snowfall = patch.snowfall
    if (patch.pinCode !== undefined) dbPatch.pin_code = patch.pinCode
    if (patch.doors !== undefined) dbPatch.doors = patch.doors

    const { data, error } = await supabase
      .from('advent_calendars')
      .update(dbPatch)
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw new Error(error.message)
    return rowToCalendar(data as SupabaseCalendarRow)
  }

  const all = readLocalCalendars()
  const idx = all.findIndex((c) => c.id === id)
  if (idx === -1) throw new Error('Calendario no encontrado')
  const updated: AdventCalendar = {
    ...all[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  }
  all[idx] = updated
  writeLocalCalendars(all)
  return updated
}

export async function deleteCalendar(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('advent_calendars').delete().eq('id', id)
    if (error) throw new Error(error.message)
    return
  }
  const all = readLocalCalendars()
  const target = all.find((c) => c.id === id)
  if (target) {
    for (const door of Object.values(target.doors)) {
      if (door.photo?.url) await deleteLocalBlob(door.photo.url).catch(() => {})
      if (door.audio?.url) await deleteLocalBlob(door.audio.url).catch(() => {})
      if (door.video?.url) await deleteLocalBlob(door.video.url).catch(() => {})
    }
  }
  writeLocalCalendars(all.filter((c) => c.id !== id))
}

export async function duplicateCalendar(source: AdventCalendar, ownerId: string): Promise<AdventCalendar> {
  const created = await createCalendar({
    ownerId,
    recipientName: `${source.recipientName} (copia)`,
    senderName: source.senderName,
    wrapper: source.wrapper,
    theme: source.theme,
    year: source.year,
    unlockMode: source.unlockMode,
    customStartDate: source.customStartDate,
    snowfall: source.snowfall,
  })
  return updateCalendar(created.id, { doors: structuredClone(source.doors) })
}

// ============================================================================
// MEDIA UPLOADS (Photos, Voice Notes, Videos)
// ============================================================================

export async function uploadMediaFile(
  file: Blob,
  opts: { userId: string; calendarId: string; day: number; kind: 'photo' | 'audio' | 'video'; fileName?: string },
): Promise<MediaAsset> {
  const extFromName = opts.fileName?.split('.').pop()?.toLowerCase()
  const extFromMime = file.type?.split('/')[1]?.split(';')[0]?.toLowerCase()
  const ext = extFromName || extFromMime || (opts.kind === 'photo' ? 'jpg' : opts.kind === 'audio' ? 'webm' : 'mp4')
  const safeName = `${opts.kind}-day${opts.day}-${Date.now()}.${ext}`

  if (isSupabaseConfigured && supabase) {
    const path = `${opts.userId}/${opts.calendarId}/${safeName}`
    const { error } = await supabase.storage.from('adviento-media').upload(path, file, {
      contentType: file.type || undefined,
      upsert: true,
    })
    if (error) throw new Error(`Error al subir archivo: ${error.message}`)
    const { data } = supabase.storage.from('adviento-media').getPublicUrl(path)
    return {
      url: data.publicUrl,
      name: opts.fileName || safeName,
      mimeType: file.type,
    }
  }

  // Local IndexedDB storage (handles large images, audio recordings, and videos cleanly!)
  const key = `${opts.calendarId}_${safeName}`
  const idbUrl = await saveLocalBlob(key, file)
  return {
    url: idbUrl,
    name: opts.fileName || safeName,
    mimeType: file.type,
  }
}

export async function removeMediaAsset(asset?: MediaAsset | null): Promise<void> {
  if (!asset?.url) return
  if (asset.url.startsWith('idb:')) {
    await deleteLocalBlob(asset.url).catch(() => {})
  }
}

// ============================================================================
// OPENED DOORS MEMORY (per recipient device)
// ============================================================================

export function getOpenedDays(calendarKey: string): number[] {
  try {
    return JSON.parse(localStorage.getItem(`${LS_OPENED_PREFIX}${calendarKey}`) || '[]')
  } catch {
    return []
  }
}

export function markDayOpened(calendarKey: string, day: number): number[] {
  const current = new Set(getOpenedDays(calendarKey))
  current.add(day)
  const arr = Array.from(current).sort((a, b) => a - b)
  localStorage.setItem(`${LS_OPENED_PREFIX}${calendarKey}`, JSON.stringify(arr))
  return arr
}
