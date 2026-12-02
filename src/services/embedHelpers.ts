/**
 * Utilities for detecting and building safe iframe embeds for Spotify, YouTube, and Vimeo links.
 */

export function parseSpotifyEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim())
    if (!url.hostname.includes('spotify.com')) return null
    const parts = url.pathname.split('/').filter(Boolean)
    // Skip optional locale segment like intl-es
    const filtered = parts[0]?.startsWith('intl-') ? parts.slice(1) : parts
    const kind = filtered[0]
    const id = filtered[1]
    if (!id || !['track', 'album', 'playlist', 'episode'].includes(kind)) return null
    return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`
  } catch {
    return null
  }
}

export function parseVideoEmbedUrl(rawUrl: string): { provider: 'youtube' | 'vimeo'; embedUrl: string } | null {
  try {
    const url = new URL(rawUrl.trim())
    const host = url.hostname.replace(/^www\./, '')

    // YouTube
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = url.searchParams.get('v')
      if (v) return { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${v}` }
      const shortsMatch = url.pathname.match(/^\/(?:shorts|embed)\/([a-zA-Z0-9_-]{6,})/)
      if (shortsMatch) {
        return { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}` }
      }
    }
    if (host === 'youtu.be') {
      const id = url.pathname.replace(/^\//, '').split('/')[0]
      if (id) return { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}` }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const m = url.pathname.match(/(\d{5,})/)
      if (m) return { provider: 'vimeo', embedUrl: `https://player.vimeo.com/video/${m[1]}` }
    }

    return null
  } catch {
    return null
  }
}

export function detectLinkKind(rawUrl: string): 'spotify' | 'youtube' | 'external' {
  if (parseSpotifyEmbedUrl(rawUrl)) return 'spotify'
  if (parseVideoEmbedUrl(rawUrl)?.provider === 'youtube') return 'youtube'
  return 'external'
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}
