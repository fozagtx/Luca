/**
 * Writes the .cube color looks in resources/luts/ from the recipes below. The looks are Luca's own:
 * every value comes from this file. Run with `npm run luts`, which also lists them for the app.
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const outDir = join(fileURLToPath(import.meta.url), '../../resources/luts')
const SIZE = 33

type Rgb = [number, number, number]

interface Recipe {
  name: string
  /** Midtone brightness: above 0 lifts, below 0 darkens; black and white stay put. */
  bright?: number
  /** S-curve strength: above 0 adds contrast, below 0 flattens. Keep within ±0.9. */
  contrast?: number
  /** Midtone balance: above 0 warms, below 0 cools. */
  temp?: number
  /** Midtone balance: above 0 leans green, below 0 magenta. */
  tint?: number
  sat?: number
  /** Color added to the dark and bright ends. */
  shadows?: Rgb
  highlights?: Rgb
  /** Adjustments around one hue: center and width in degrees, saturation factor, hue shift. */
  hues?: { at: number; width: number; sat?: number; shift?: number }[]
  /** Where black and white end up; a raised black gives a faded look. */
  range?: [number, number]
}

/** Keeps the greens natural-looking and the skin tones calm in the stronger looks. */
const SKIN = 25
const GREEN = 110
const BLUE = 215

const RECIPES: Record<string, Recipe> = {
  AestheticLut: {
    name: 'Aesthetic',
    bright: 0.08,
    contrast: -0.12,
    temp: 0.07,
    sat: 0.88,
    shadows: [0.03, 0.01, 0.015],
    highlights: [0.02, 0.005, -0.03],
    range: [0.055, 0.965]
  },
  BasicGrade: { name: 'Basic Grade', bright: 0.04, contrast: 0.28, sat: 1.08 },
  BlueArchitecture: {
    name: 'Blue Architecture',
    contrast: 0.35,
    temp: -0.1,
    sat: 0.82,
    shadows: [-0.02, 0.005, 0.04],
    hues: [{ at: BLUE, width: 60, sat: 1.3 }]
  },
  BlueDarkVibes: {
    name: 'Blue Dark Vibes',
    bright: -0.42,
    contrast: 0.3,
    temp: -0.11,
    sat: 0.8,
    shadows: [-0.015, 0.01, 0.075]
  },
  BlueHour: {
    name: 'Blue Hour',
    bright: -0.16,
    contrast: 0.12,
    temp: -0.15,
    tint: -0.02,
    sat: 0.95,
    shadows: [0, 0.005, 0.06],
    highlights: [0.03, 0.005, 0]
  },
  ColdChrome: {
    name: 'Cold Chrome',
    contrast: 0.5,
    temp: -0.07,
    sat: 0.48,
    highlights: [-0.015, 0.005, 0.015]
  },
  CrispAutumn: {
    name: 'Crisp Autumn',
    contrast: 0.42,
    temp: 0.1,
    sat: 1.1,
    hues: [
      { at: 95, width: 60, sat: 0.9, shift: -38 },
      { at: 35, width: 35, sat: 1.15 }
    ]
  },
  DarkAesthetic: {
    name: 'Dark Aesthetic',
    bright: -0.42,
    contrast: 0.32,
    temp: 0.04,
    sat: 0.68,
    shadows: [0.015, 0.012, 0.02],
    range: [0.02, 0.94]
  },
  DarkAestheticV2: {
    name: 'Dark Aesthetic 2',
    bright: -0.36,
    contrast: 0.45,
    temp: 0.02,
    sat: 0.76,
    shadows: [-0.01, 0.015, 0.02],
    highlights: [0.03, 0.01, -0.025]
  },
  DarkAestheticFilter: {
    name: 'Dark Aesthetic Filter',
    bright: -0.58,
    contrast: 0.62,
    sat: 0.42,
    highlights: [0.012, 0.005, -0.01]
  },
  DarkAndSomber: {
    name: 'Dark and Somber',
    bright: -0.4,
    contrast: 0.08,
    temp: -0.07,
    sat: 0.5,
    shadows: [0.005, 0.015, 0.03],
    range: [0.025, 0.9]
  },
  HardBoost: { name: 'Hard Boost', contrast: 0.75, sat: 1.34 },
  NeutralGrade: { name: 'Neutral', contrast: 0.16, sat: 1.02 },
  LowContrast: {
    name: 'Low Contrast',
    bright: 0.05,
    contrast: -0.32,
    sat: 0.92,
    range: [0.06, 0.95]
  },
  Subtle: { name: 'Subtle', bright: 0.02, contrast: 0.08, temp: 0.015, sat: 1.03 },
  CoastalMorning: {
    name: 'Coastal Morning',
    bright: 0.2,
    contrast: -0.06,
    temp: 0.03,
    sat: 0.92,
    shadows: [0, 0.018, 0.03],
    highlights: [0.012, 0.004, -0.015],
    range: [0.03, 0.985]
  },
  LushGreen: {
    name: 'Lush Green',
    contrast: 0.26,
    temp: 0.05,
    sat: 1.05,
    shadows: [-0.012, 0.018, -0.005],
    highlights: [0.018, 0.008, -0.02],
    hues: [{ at: GREEN, width: 65, sat: 1.32, shift: 8 }]
  },
  MagicHour: {
    name: 'Magic Hour',
    bright: 0.07,
    contrast: 0.1,
    temp: 0.16,
    tint: -0.02,
    sat: 1.06,
    shadows: [0.03, 0.005, 0.025],
    highlights: [0.03, 0.005, -0.06]
  },
  NaturalBoost: {
    name: 'Natural Boost',
    bright: 0.05,
    contrast: 0.2,
    sat: 1.16,
    hues: [{ at: SKIN, width: 30, sat: 0.9 }]
  },
  OrangeAndBlue: {
    name: 'Orange & Blue',
    contrast: 0.36,
    sat: 1.04,
    shadows: [-0.055, 0.015, 0.06],
    highlights: [0.05, 0.008, -0.05],
    hues: [
      { at: SKIN, width: 35, sat: 1.12 },
      { at: BLUE, width: 60, sat: 1.08, shift: -18 }
    ]
  },
  SoftBlackAndWhite: {
    name: 'Soft Black & White',
    bright: 0.04,
    contrast: 0.1,
    sat: 0,
    range: [0.04, 0.97]
  },
  Waves: {
    name: 'Waves',
    bright: 0.06,
    contrast: 0.14,
    temp: -0.08,
    tint: 0.02,
    shadows: [-0.02, 0.022, 0.035],
    hues: [{ at: BLUE, width: 60, sat: 1.2, shift: -14 }]
  }
}

const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const luma = ([r, g, b]: Rgb): number => 0.2126 * r + 0.7152 * g + 0.0722 * b

/** Hue in degrees, or null for a grey. */
function hueOf([r, g, b]: Rgb): number | null {
  const max = Math.max(r, g, b)
  const span = max - Math.min(r, g, b)
  if (span < 1e-6) return null
  const h = max === r ? ((g - b) / span) % 6 : max === g ? (b - r) / span + 2 : (r - g) / span + 4
  return (h * 60 + 360) % 360
}

/** Turns the color about the grey axis, which leaves greys alone and keeps r + g + b. */
function turnHue([r, g, b]: Rgb, degrees: number): Rgb {
  const a = (degrees * Math.PI) / 180
  const cos = Math.cos(a)
  const along = (1 - cos) / 3
  const across = Math.sin(a) / Math.sqrt(3)
  return [
    r * (cos + along) + g * (along - across) + b * (along + across),
    r * (along + across) + g * (cos + along) + b * (along - across),
    r * (along - across) + g * (along + across) + b * (cos + along)
  ]
}

const saturate = (c: Rgb, amount: number): Rgb => {
  const l = luma(c)
  return c.map((v) => l + (v - l) * amount) as Rgb
}

function grade(input: Rgb, k: Recipe): Rgb {
  const { bright = 0, contrast = 0, temp = 0, tint = 0, sat = 1, range = [0, 1] } = k

  // power curves move the midtones and leave black and white where they are
  const balance: Rgb = [temp - tint / 2, tint, -temp - tint / 2]
  let c = input.map((v, i) => v ** (2 ** -(bright + balance[i]))) as Rgb
  c = c.map((v) => v + contrast * v * (1 - v) * (2 * v - 1)) as Rgb

  const hue = hueOf(c)
  if (hue !== null) {
    let amount = sat
    let shift = 0
    for (const h of k.hues ?? []) {
      const away = Math.abs(((hue - h.at + 540) % 360) - 180)
      if (away >= h.width) continue
      const weight = (1 + Math.cos((Math.PI * away) / h.width)) / 2
      amount *= 1 + ((h.sat ?? 1) - 1) * weight
      shift += (h.shift ?? 0) * weight
    }
    c = saturate(shift ? turnHue(c, shift) : c, amount)
  }

  // tint the two ends, fading out at pure black and white so they stay neutral
  const l = clamp(luma(c))
  const dark = 4 * l * (1 - l) ** 2 * 1.6
  const light = 4 * l ** 2 * (1 - l) * 1.6
  const [lo, hi] = range
  return c.map((v, i) => {
    const toned = v + (k.shadows?.[i] ?? 0) * dark + (k.highlights?.[i] ?? 0) * light
    return clamp(lo + clamp(toned) * (hi - lo))
  }) as Rgb
}

for (const [file, recipe] of Object.entries(RECIPES)) {
  const rows: string[] = []
  const step = 1 / (SIZE - 1)
  // .cube order: red fastest, then green, then blue
  for (let b = 0; b < SIZE; b++)
    for (let g = 0; g < SIZE; g++)
      for (let r = 0; r < SIZE; r++)
        rows.push(
          grade([r * step, g * step, b * step], recipe)
            .map((v) => v.toFixed(5))
            .join(' ')
        )
  writeFileSync(
    join(outDir, `${file}.cube`),
    `# Made for Luca by scripts/luts-build.ts, MIT License\nTITLE "${recipe.name}"\nLUT_3D_SIZE ${SIZE}\n${rows.join('\n')}\n`
  )
}
console.log(`Built ${Object.keys(RECIPES).length} looks in ${outDir}\n`)
