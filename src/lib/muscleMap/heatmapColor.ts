/** Red intensity scale: inactive gray → light red → deep crimson. */

const RED_SCALE = ['#D4D4DC', '#FFCDD2', '#EF5350', '#D32F2F', '#8B0000'] as const

const COSMETIC = {
  head: '#B8B8C0',
  hair: '#3A3A42',
  neutral: '#8E8E98',
} as const

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

function lerpHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}

/** Map 0–100 activation to red heat color. Below threshold stays inactive gray. */
export function workoutHeatColor(pct: number, threshold = 12): string {
  const t = Math.max(0, Math.min(100, pct)) / 100
  if (t < threshold / 100) return RED_SCALE[0]

  const curved = t * t * (3 - 2 * t)
  const scaled = curved * (RED_SCALE.length - 1)
  const lower = Math.floor(scaled)
  const upper = Math.min(lower + 1, RED_SCALE.length - 1)
  const frac = scaled - lower
  if (frac < 0.01) return RED_SCALE[lower]
  return lerpHex(RED_SCALE[lower], RED_SCALE[upper], frac)
}

export function cosmeticFill(slug: string): string | null {
  if (slug === 'head') return COSMETIC.head
  if (slug === 'hair') return COSMETIC.hair
  if (['hands', 'feet', 'knees', 'tibialis', 'ankles', 'neck'].includes(slug)) return COSMETIC.neutral
  return null
}

export const HEAT_GRADIENT_CSS =
  'linear-gradient(90deg, #D4D4DC, #FFCDD2, #EF5350, #D32F2F, #8B0000)'
