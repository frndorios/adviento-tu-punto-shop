import type { AdventCalendar, ThemeId, WrapperStyle } from '../types/advent'

export interface ThemePalette {
  id: ThemeId
  name: string
  description: string
  bgDark: string
  bgDarkRadial: string
  accent: string
  accentHover: string
  gold: string
  goldSoft: string
  cream: string
  textOnDark: string
  mutedOnDark: string
  /** 4 alternating gift box colors for doors 1..23 */
  doorVariants: [
    { bg: string; text: string; ribbon: string },
    { bg: string; text: string; ribbon: string },
    { bg: string; text: string; ribbon: string },
    { bg: string; text: string; ribbon: string },
  ]
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  burgundy: {
    id: 'burgundy',
    name: 'Clásico Burdeos y Oro',
    description: 'Cálido, navideño y atemporal con lazos dorados',
    bgDark: '#5a0d1a',
    bgDarkRadial: 'radial-gradient(circle at 50% 25%, #7b1427 0%, #5a0d1a 58%, #3c0711 100%)',
    accent: '#b3122e',
    accentHover: '#8f1028',
    gold: '#e6c27a',
    goldSoft: '#f3d68f',
    cream: '#fbf3e8',
    textOnDark: '#fbf3e8',
    mutedOnDark: '#e9cfc4',
    doorVariants: [
      { bg: '#7f0e22', text: '#fbf3e8', ribbon: '#e6c27a' },
      { bg: '#b8112d', text: '#fbf3e8', ribbon: '#e6c27a' },
      { bg: '#faf0e3', text: '#8f1028', ribbon: '#dfbd74' },
      { bg: '#f2d6d9', text: '#8f1028', ribbon: '#dfbd74' },
    ],
  },
  midnight: {
    id: 'midnight',
    name: 'Noche de Invierno',
    description: 'Azul medianoche estrellado con champán y nieve',
    bgDark: '#0f1b33',
    bgDarkRadial: 'radial-gradient(circle at 50% 25%, #1d3560 0%, #0f1b33 60%, #080f1f 100%)',
    accent: '#234c88',
    accentHover: '#193968',
    gold: '#e8cc84',
    goldSoft: '#f6e1a6',
    cream: '#f5f7fc',
    textOnDark: '#f5f7fc',
    mutedOnDark: '#c5d3ea',
    doorVariants: [
      { bg: '#162b52', text: '#f5f7fc', ribbon: '#e8cc84' },
      { bg: '#254a83', text: '#f5f7fc', ribbon: '#e8cc84' },
      { bg: '#f3f6fc', text: '#162b52', ribbon: '#d9b96f' },
      { bg: '#d8e3f4', text: '#162b52', ribbon: '#d9b96f' },
    ],
  },
  forest: {
    id: 'forest',
    name: 'Bosque de Pino',
    description: 'Verde abeto acogedor con latón y crema marfil',
    bgDark: '#0f2d21',
    bgDarkRadial: 'radial-gradient(circle at 50% 25%, #1c4d39 0%, #0f2d21 60%, #081a13 100%)',
    accent: '#1f6448',
    accentHover: '#174c37',
    gold: '#e0bc70',
    goldSoft: '#f2d694',
    cream: '#f7f4ec',
    textOnDark: '#f7f4ec',
    mutedOnDark: '#c9ded4',
    doorVariants: [
      { bg: '#144130', text: '#f7f4ec', ribbon: '#e0bc70' },
      { bg: '#22664a', text: '#f7f4ec', ribbon: '#e0bc70' },
      { bg: '#f7f2e5', text: '#144130', ribbon: '#d3ad5f' },
      { bg: '#dce9e1', text: '#144130', ribbon: '#d3ad5f' },
    ],
  },
  rose: {
    id: 'rose',
    name: 'Rosa Terciopelo',
    description: 'Romántico en ciruela, frambuesa y oro rosado',
    bgDark: '#3f1229',
    bgDarkRadial: 'radial-gradient(circle at 50% 25%, #651d42 0%, #3f1229 60%, #260918 100%)',
    accent: '#a02658',
    accentHover: '#801c45',
    gold: '#ecc39d',
    goldSoft: '#f7d9bd',
    cream: '#fdf4f7',
    textOnDark: '#fdf4f7',
    mutedOnDark: '#ead0dd',
    doorVariants: [
      { bg: '#61193d', text: '#fdf4f7', ribbon: '#ecc39d' },
      { bg: '#a3285b', text: '#fdf4f7', ribbon: '#ecc39d' },
      { bg: '#fcf3f6', text: '#61193d', ribbon: '#dfae84' },
      { bg: '#f4d9e5', text: '#61193d', ribbon: '#dfae84' },
    ],
  },
}

export const WRAPPERS: Array<{ id: WrapperStyle; label: string; subtitle: string }> = [
  {
    id: 'envelope',
    label: 'Sobre',
    subtitle: 'Carta sellada con lacre dorado y sello 24',
  },
  {
    id: 'giftbox',
    label: 'Caja de regalo',
    subtitle: 'Caja clásica envuelta con lazo dorado',
  },
  {
    id: 'door',
    label: 'Puerta',
    subtitle: 'Puerta navideña con corona de pino',
  },
]

export interface BentoTileSpec {
  day: number
  /** Desktop 8x4 CSS grid placement (1-indexed) */
  colStart: number
  colSpan: number
  rowStart: number
  rowSpan: number
  variantIndex: 0 | 1 | 2 | 3
}

/**
 * Asymmetric 8x4 festive Bento grid layout matching a classic luxury advent calendar:
 * - Shuffled numbers 1..23 with varied shapes (2x1 wide, 1x2 tall, 1x1 square)
 * - Huge golden 3x2 Day 24 "LA ESTRELLA" at bottom-right
 */
export const BENTO_LAYOUT: BentoTileSpec[] = [
  // Row 1
  { day: 9, colStart: 1, colSpan: 2, rowStart: 1, rowSpan: 1, variantIndex: 0 },
  { day: 16, colStart: 3, colSpan: 1, rowStart: 1, rowSpan: 2, variantIndex: 1 },
  { day: 18, colStart: 4, colSpan: 1, rowStart: 1, rowSpan: 1, variantIndex: 2 },
  { day: 21, colStart: 5, colSpan: 1, rowStart: 1, rowSpan: 1, variantIndex: 0 },
  { day: 20, colStart: 6, colSpan: 1, rowStart: 1, rowSpan: 1, variantIndex: 3 },
  { day: 14, colStart: 7, colSpan: 1, rowStart: 1, rowSpan: 1, variantIndex: 0 },
  { day: 22, colStart: 8, colSpan: 1, rowStart: 1, rowSpan: 1, variantIndex: 3 },

  // Row 2
  { day: 1, colStart: 1, colSpan: 1, rowStart: 2, rowSpan: 2, variantIndex: 1 },
  { day: 5, colStart: 2, colSpan: 1, rowStart: 2, rowSpan: 1, variantIndex: 3 },
  // col 3 occupied by day 16
  { day: 11, colStart: 4, colSpan: 1, rowStart: 2, rowSpan: 1, variantIndex: 3 },
  { day: 8, colStart: 5, colSpan: 1, rowStart: 2, rowSpan: 1, variantIndex: 2 },
  { day: 2, colStart: 6, colSpan: 1, rowStart: 2, rowSpan: 1, variantIndex: 1 },
  { day: 23, colStart: 7, colSpan: 1, rowStart: 2, rowSpan: 1, variantIndex: 2 },
  { day: 10, colStart: 8, colSpan: 1, rowStart: 2, rowSpan: 1, variantIndex: 1 },

  // Row 3
  // col 1 occupied by day 1
  { day: 3, colStart: 2, colSpan: 1, rowStart: 3, rowSpan: 1, variantIndex: 0 },
  { day: 4, colStart: 3, colSpan: 1, rowStart: 3, rowSpan: 1, variantIndex: 2 },
  { day: 15, colStart: 4, colSpan: 1, rowStart: 3, rowSpan: 1, variantIndex: 0 },
  { day: 12, colStart: 5, colSpan: 1, rowStart: 3, rowSpan: 1, variantIndex: 1 },
  { day: 24, colStart: 6, colSpan: 3, rowStart: 3, rowSpan: 2, variantIndex: 2 },

  // Row 4
  { day: 17, colStart: 1, colSpan: 1, rowStart: 4, rowSpan: 1, variantIndex: 2 },
  { day: 13, colStart: 2, colSpan: 1, rowStart: 4, rowSpan: 1, variantIndex: 3 },
  { day: 6, colStart: 3, colSpan: 1, rowStart: 4, rowSpan: 1, variantIndex: 1 },
  { day: 19, colStart: 4, colSpan: 1, rowStart: 4, rowSpan: 1, variantIndex: 3 },
  { day: 7, colStart: 5, colSpan: 1, rowStart: 4, rowSpan: 1, variantIndex: 2 },
  // cols 6-8 occupied by day 24
]

/** 24 inspiring Spanish prompts for every day of December */
export const DAILY_PROMPTS: Record<number, string> = {
  1: 'Hoy empieza nuestra cuenta atrás. Quiero que sepas lo feliz que me hace compartir este diciembre contigo:',
  2: 'Cada vez que suena esta canción me acuerdo automáticamente de ti. Dale al play:',
  3: 'Hoy te toca elegir plan sin excusas. He preparado un vale especial para ti:',
  4: 'Esta foto la miro más veces de las que te imaginas. Te cuento por qué:',
  5: 'Tres cosas pequeñas que haces sin darte cuenta y que me alegran la semana:',
  6: 'Si pudiera repetir un día entero de este año contigo, elegiría sin dudar aquel en que…',
  7: 'Te grabé esta nota de voz para que la escuches cuando necesites una sonrisa:',
  8: 'Un lugar al que todavía no hemos ido juntos, pero que ya me imagino recorriendo contigo:',
  9: 'Gracias por haber estado ahí cuando más lo necesitaba este año, sobre todo el día que…',
  10: 'Una frase, serie, anime o película que me recuerda muchísimo a tu forma de ser:',
  11: 'Lo primero que pensé la primera vez que nos conocimos (y nunca te lo dije del todo):',
  12: 'Ya vamos por la mitad de Adviento. Hoy toca maratón de nuestra serie o merienda juntos por mi cuenta:',
  13: 'Una anécdota nuestra que siempre me hace reír aunque haya pasado el tiempo:',
  14: 'Lo que más admiro de ti cuando las cosas se ponen difíciles:',
  15: 'Un vídeo corto o recuerdo en movimiento que guardo como un tesoro:',
  16: 'Un deseo concreto que tengo para nosotros en el año que viene:',
  17: 'Esta canción define perfectamente nuestra historia. Sube el volumen:',
  18: 'Un pequeño secreto bonito que me apetece confesarte hoy:',
  19: 'Si te tuviera que describir en cinco palabras que solo tú entenderías:',
  20: 'Solo faltan cuatro días para Nochebuena. Hoy te regalo un vale para desconectar del mundo:',
  21: 'El momento más bonito que vivimos este otoño juntos:',
  22: 'Una promesa sencilla que quiero cumplir contigo muy pronto:',
  23: 'Mañana se abre la última puerta. Antes, quería darte las gracias por todo este año:',
  24: '¡Feliz Nochebuena! Llegaste a la estrella final. Todo este calendario es solo una pequeña muestra de lo mucho que significas para mí:',
}

/** Interactive sample calendar used in the Landing Page live Hero Phone Demo */
export function createHeroDemoCalendar(): AdventCalendar {
  const year = new Date().getFullYear()
  const now = new Date().toISOString()
  return {
    id: 'hero-demo',
    ownerId: 'demo',
    shareSlug: 'demo',
    recipientName: 'tu persona especial',
    senderName: 'tu nombre',
    wrapper: 'giftbox',
    theme: 'burgundy',
    year,
    unlockMode: 'all_open',
    snowfall: true,
    doors: {
      1: {
        day: 1,
        message: 'Hoy empieza diciembre y he escondido 24 recuerdos para que cada mañana tengas una pequeña sorpresa.',
      },
      2: {
        day: 2,
        message: 'Cada vez que suena esta canción me acuerdo automáticamente de ti. Sube el volumen:',
        link: {
          url: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT',
          label: 'Escuchar nuestra canción en Spotify',
          kind: 'spotify',
        },
      },
      3: {
        day: 3,
        message: 'Hoy el plan lo eliges tú: cena, postre o maratón de nuestra serie favorita.',
        voucher: {
          title: 'Una noche de cena y maratón donde tú elijas',
          subtitle: 'Canjeable cuando tú quieras',
        },
      },
      24: {
        day: 24,
        message:
          '¡Feliz Navidad! Gracias por cada risa, cada abrazo y cada día compartido este año. Ahora puedes guardar todo el mes en PDF para siempre.',
        voucher: {
          title: 'Una escapada sorpresa de fin de semana',
          subtitle: 'Maletas listas cuando tú digas',
        },
      },
    },
    createdAt: now,
    updatedAt: now,
  }
}
