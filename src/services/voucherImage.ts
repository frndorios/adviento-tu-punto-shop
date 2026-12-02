import { THEMES } from '../data/themes'
import { BRAND } from '../config/brand'
import type { ThemeId, VoucherContent } from '../types/advent'

export interface RenderVoucherOptions {
  voucher: VoucherContent
  day: number
  dateLabel: string
  recipientName: string
  senderName: string
  themeId: ThemeId
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 3): string[] {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length === maxLines - 1) break
    }
  }
  if (current) lines.push(current)
  if (lines.length > maxLines) {
    lines.length = maxLines
  }
  return lines
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/**
 * Generates a high-resolution (1200x700) shareable luxury golden voucher PNG Blob.
 */
export async function generateVoucherPng(opts: RenderVoucherOptions): Promise<Blob> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {})
  }

  const width = 1200
  const height = 700
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas no disponible')

  const theme = THEMES[opts.themeId] ?? THEMES.burgundy

  // 1. Festive dark backdrop with warm radial glow
  const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.35, 60, width * 0.5, height * 0.5, width * 0.72)
  bgGrad.addColorStop(0, theme.accent)
  bgGrad.addColorStop(0.55, theme.bgDark)
  bgGrad.addColorStop(1, '#1a0c10')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Subtle decorative stars/sparkles in corners
  ctx.fillStyle = 'rgba(254, 205, 101, 0.32)'
  const stars = [
    [95, 92, 4],
    [180, 62, 2.5],
    [1085, 86, 4.5],
    [1015, 64, 2.5],
    [120, 605, 3],
    [1070, 615, 3.5],
    [260, 635, 2],
    [940, 640, 2],
  ]
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath()
    ctx.arc(sx, sy, sr, 0, Math.PI * 2)
    ctx.fill()
  }

  // Top subtle header text
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fecd65'
  ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText(
    `CALENDARIO DE ADVIENTO  ·  PUERTA ${opts.day}  ·  ${opts.dateLabel.toUpperCase()}`,
    width / 2,
    72,
  )

  // 2. Luxury Golden Notched Ticket Card
  const cardX = 96
  const cardY = 112
  const cardW = width - cardX * 2
  const cardH = 446
  const radius = 34
  const notchR = 28
  const notchY = cardY + cardH / 2

  // Card drop shadow
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)'
  ctx.shadowBlur = 44
  ctx.shadowOffsetY = 20

  // Ticket shape with left and right semicircle cutouts
  ctx.beginPath()
  ctx.moveTo(cardX + radius, cardY)
  ctx.lineTo(cardX + cardW - radius, cardY)
  ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + radius)
  ctx.lineTo(cardX + cardW, notchY - notchR)
  ctx.arc(cardX + cardW, notchY, notchR, -Math.PI / 2, Math.PI / 2, true)
  ctx.lineTo(cardX + cardW, cardY + cardH - radius)
  ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - radius, cardY + cardH)
  ctx.lineTo(cardX + radius, cardY + cardH)
  ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - radius)
  ctx.lineTo(cardX, notchY + notchR)
  ctx.arc(cardX, notchY, notchR, Math.PI / 2, -Math.PI / 2, true)
  ctx.lineTo(cardX, cardY + radius)
  ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY)
  ctx.closePath()

  const ticketGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH)
  ticketGrad.addColorStop(0, '#fffaf0')
  ticketGrad.addColorStop(0.45, '#fdeec7')
  ticketGrad.addColorStop(1, '#f5d78c')
  ctx.fillStyle = ticketGrad
  ctx.fill()
  ctx.restore()

  // Inner dashed gold frame
  ctx.save()
  drawRoundedRect(ctx, cardX + 24, cardY + 24, cardW - 48, cardH - 48, 22)
  ctx.strokeStyle = '#b8893d'
  ctx.lineWidth = 3
  ctx.setLineDash([12, 8])
  ctx.stroke()
  ctx.restore()

  // Recipient pill inside ticket
  ctx.fillStyle = '#9b1028'
  ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText('V A L E   P O R', width / 2, cardY + 96)

  // Thin ornamental gold divider under VALE POR
  ctx.strokeStyle = 'rgba(184, 137, 61, 0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(width / 2 - 70, cardY + 116)
  ctx.lineTo(width / 2 + 70, cardY + 116)
  ctx.stroke()

  // Main Voucher Title (wrapped cleanly, adaptive size)
  const rawTitle = opts.voucher.title.trim()
  const titleFontSize = rawTitle.length > 42 ? 44 : rawTitle.length > 26 ? 52 : 60
  ctx.fillStyle = '#2a1014'
  ctx.font = `500 ${titleFontSize}px "Fraunces", Georgia, serif`
  const lines = wrapText(ctx, rawTitle, cardW - 150, 3)
  const lineHeight = titleFontSize * 1.22
  const blockHeight = lines.length * lineHeight
  const startY = cardY + 240 - blockHeight / 2 + titleFontSize * 0.35

  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight)
  })

  // Subtitle & Signature inside ticket
  const subtitleText = opts.voucher.subtitle?.trim() || 'Canjeable cuando tú quieras'
  ctx.fillStyle = '#6f4f22'
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText(subtitleText, width / 2, cardY + cardH - 96)

  ctx.fillStyle = '#5a0d1a'
  ctx.font = 'italic 500 24px "Fraunces", Georgia, serif'
  ctx.fillText(`Para ${opts.recipientName}  ·  Firmado: ${opts.senderName}`, width / 2, cardY + cardH - 54)

  // 3. Bottom brand watermark (white Tu Punto Shop logo)
  const logoImg = await loadImage(BRAND.logoUrl)
  if (logoImg) {
    // Draw tinted white version via tiny temp canvas
    const targetH = 38
    const targetW = Math.round((logoImg.width / logoImg.height) * targetH)
    const tmp = document.createElement('canvas')
    tmp.width = targetW
    tmp.height = targetH
    const tctx = tmp.getContext('2d')
    if (tctx) {
      tctx.drawImage(logoImg, 0, 0, targetW, targetH)
      tctx.globalCompositeOperation = 'source-in'
      tctx.fillStyle = '#f9f8f6'
      tctx.fillRect(0, 0, targetW, targetH)
      ctx.save()
      ctx.globalAlpha = 0.85
      ctx.drawImage(tmp, width / 2 - targetW / 2, height - 86, targetW, targetH)
      ctx.restore()
    }
  }

  ctx.fillStyle = 'rgba(249, 248, 246, 0.58)'
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText('adviento.tupuntoshop.com.co', width / 2, height - 24)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('No se pudo generar la imagen del vale.'))
    }, 'image/png')
  })
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
