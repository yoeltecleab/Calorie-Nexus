import type { BrandProfile, GymChain } from '../types'

/** Stair-climber SPM from level — interpolated from manufacturer step-rate tables. */
function stairMasterSpm(level: number): number {
  const table: [number, number][] = [
    [1, 24], [5, 44], [8, 58], [10, 68], [12, 78], [15, 90], [18, 100], [20, 110],
  ]
  return interpolate(level, table)
}

function matrixSpm(level: number): number {
  const table: [number, number][] = [
    [1, 28], [5, 48], [8, 62], [10, 72], [12, 82], [15, 92], [18, 102], [20, 112],
  ]
  return interpolate(level, table)
}

function lifeFitnessSpm(level: number): number {
  const table: [number, number][] = [
    [1, 22], [5, 40], [8, 52], [10, 60], [12, 70], [15, 80], [18, 88], [20, 96],
  ]
  return interpolate(level, table)
}

function precorSpm(level: number): number {
  const table: [number, number][] = [
    [1, 26], [5, 46], [8, 58], [10, 66], [12, 76], [15, 86], [18, 96], [20, 104],
  ]
  return interpolate(level, table)
}

function interpolate(level: number, table: [number, number][]): number {
  const clamped = Math.max(table[0][0], Math.min(table[table.length - 1][0], level))
  for (let i = 0; i < table.length - 1; i++) {
    const [l0, s0] = table[i]
    const [l1, s1] = table[i + 1]
    if (clamped >= l0 && clamped <= l1) {
      const t = (clamped - l0) / (l1 - l0)
      return Math.round(s0 + t * (s1 - s0))
    }
  }
  return table[table.length - 1][1]
}

export const STAIR_BRANDS: BrandProfile[] = [
  {
    id: 'stairmaster',
    name: 'StairMaster',
    manufacturer: 'Core Health & Fitness',
    gyms: ['Planet Fitness', 'LA Fitness', '24 Hour Fitness', 'Gold\'s Gym'],
    levelToSpm: stairMasterSpm,
    maxLevel: 20,
    notes: 'StepMill Gauntlet — Level 10 ≈ 68 steps/min',
  },
  {
    id: 'matrix',
    name: 'Matrix',
    manufacturer: 'Johnson Health Tech',
    gyms: ['Planet Fitness', 'Anytime Fitness', 'Crunch Fitness'],
    levelToSpm: matrixSpm,
    maxLevel: 20,
    notes: 'Matrix StepMill — slightly faster cadence per level',
  },
  {
    id: 'life-fitness',
    name: 'Life Fitness',
    manufacturer: 'Life Fitness',
    gyms: ['Planet Fitness', 'Equinox', 'YMCA', 'LA Fitness'],
    levelToSpm: lifeFitnessSpm,
    maxLevel: 20,
    notes: 'PowerMill — common on Planet Fitness cardio decks',
  },
  {
    id: 'precor',
    name: 'Precor',
    manufacturer: 'Precor',
    gyms: ['Planet Fitness', 'Lifetime Fitness', 'YMCA'],
    levelToSpm: precorSpm,
    maxLevel: 20,
    notes: 'Stepper series — smooth step-rate progression',
  },
]

export const GYM_CHAINS: GymChain[] = [
  {
    id: 'planet-fitness',
    name: 'Planet Fitness',
    likelyBrands: {
      treadmill: 'life-fitness',
      'stair-climber': 'stairmaster',
      elliptical: 'precor',
      'stationary-bike': 'life-fitness',
      rowing: 'life-fitness',
      'arc-trainer': 'precor',
    },
  },
  {
    id: 'la-fitness',
    name: 'LA Fitness',
    likelyBrands: {
      treadmill: 'life-fitness',
      'stair-climber': 'stairmaster',
      elliptical: 'matrix',
      'stationary-bike': 'life-fitness',
    },
  },
  {
    id: 'anytime-fitness',
    name: 'Anytime Fitness',
    likelyBrands: {
      treadmill: 'matrix',
      'stair-climber': 'matrix',
      elliptical: 'matrix',
    },
  },
  {
    id: 'equinox',
    name: 'Equinox',
    likelyBrands: {
      treadmill: 'life-fitness',
      'stair-climber': 'stairmaster',
      elliptical: 'precor',
    },
  },
  {
    id: 'unknown',
    name: 'Not sure / Other gym',
    likelyBrands: {},
  },
]

export function getBrand(id: string): BrandProfile | undefined {
  return STAIR_BRANDS.find((b) => b.id === id)
}

export function getGymChain(id: string): GymChain | undefined {
  return GYM_CHAINS.find((g) => g.id === id)
}

export function resolveStepsPerMin(
  brandId: string | undefined,
  level: number,
  manualSpm?: number,
): number {
  if (manualSpm && manualSpm > 0) return manualSpm
  const brand = brandId ? getBrand(brandId) : undefined
  if (brand) return brand.levelToSpm(level)
  return stairMasterSpm(level)
}
