import type { ActivityId, ExtraActivity, MachineInput, MachineSession, UserProfile } from '../types'
import { calculateBurnRate } from './calories'

const intensityInput = (defaultVal = 5): MachineInput => ({
  key: 'intensity',
  label: 'Effort level',
  unit: '/10',
  type: 'slider',
  min: 1,
  max: 10,
  step: 1,
  default: defaultVal,
})

export const EXTRAS: ExtraActivity[] = [
  {
    id: 'outdoor-walk',
    name: 'Outdoor Walk',
    tagline: '3.5 mph flat — ~4.3 MET',
    category: 'Walking & Running',
    accent: 'var(--accent)',
    met: 4.3,
    impactBase: 20,
    inputs: [{ key: 'speed', label: 'Pace', unit: 'mph', type: 'slider', min: 2, max: 5, step: 0.1, default: 3.5 }],
  },
  {
    id: 'outdoor-run',
    name: 'Outdoor Run',
    tagline: '6 mph (10 min/mile) — ~9.8 MET',
    category: 'Walking & Running',
    accent: 'var(--accent)',
    met: 9.8,
    impactBase: 72,
    inputs: [{ key: 'speed', label: 'Pace', unit: 'mph', type: 'slider', min: 5, max: 12, step: 0.1, default: 6 }],
  },
  {
    id: 'outdoor-cycle',
    name: 'Outdoor Cycling',
    tagline: '12–14 mph flat-moderate terrain — ~8.0 MET',
    category: 'Cycling',
    accent: 'var(--accent)',
    met: 8.0,
    impactBase: 6,
    inputs: [{ key: 'speed', label: 'Speed', unit: 'mph', type: 'slider', min: 8, max: 20, step: 0.5, default: 13 }],
  },
  {
    id: 'hiking',
    name: 'Hiking',
    tagline: 'Moderate cross-country — ~6.0 MET (rolling trail, not steep)',
    category: 'Outdoor',
    accent: 'var(--accent)',
    met: 6.0,
    impactBase: 35,
    inputs: [
      { key: 'grade', label: 'Avg grade', unit: '%', type: 'slider', min: 0, max: 25, step: 1, default: 0 },
      intensityInput(5),
    ],
  },
  {
    id: 'swimming-laps',
    name: 'Swimming Laps',
    tagline: 'Continuous freestyle, moderate effort — ~6.0 MET',
    category: 'Aquatic',
    accent: 'var(--accent)',
    met: 6.0,
    impactBase: 2,
    inputs: [{ key: 'pace', label: 'Effort', unit: '/10', type: 'slider', min: 1, max: 10, step: 1, default: 6 }],
  },
  {
    id: 'jump-rope',
    name: 'Jump Rope',
    tagline: '<100 skips/min — ~8.8 MET; often done as intervals within 30 min',
    category: 'Training',
    accent: 'var(--accent)',
    met: 8.8,
    impactBase: 78,
    inputs: [{ key: 'skipsPerMin', label: 'Skips / min', unit: 'spm', type: 'slider', min: 60, max: 160, step: 5, default: 95 }],
  },
  {
    id: 'basketball',
    name: 'Basketball',
    tagline: 'Casual pickup / shootaround — ~6.5 MET',
    category: 'Team Sports',
    accent: 'var(--accent)',
    met: 6.5,
    impactBase: 68,
    inputs: [intensityInput(5)],
  },
  {
    id: 'soccer',
    name: 'Soccer',
    tagline: 'Casual / recreational play — ~7.0 MET',
    category: 'Team Sports',
    accent: 'var(--accent)',
    met: 7.0,
    impactBase: 65,
    inputs: [intensityInput(5)],
  },
  {
    id: 'yoga',
    name: 'Yoga',
    tagline: 'General Hatha flow — ~3.0 MET (light, not high cardio)',
    category: 'Mind-Body',
    accent: 'var(--accent)',
    met: 3.0,
    impactBase: 10,
    inputs: [intensityInput(5)],
  },
  {
    id: 'hiit',
    name: 'HIIT',
    tagline: '30s work / 30s rest for full session — ~8.0 MET session average',
    category: 'Training',
    accent: 'var(--accent)',
    met: 8.0,
    impactBase: 60,
    inputs: [intensityInput(5)],
  },
  {
    id: 'rock-climbing',
    name: 'Rock Climbing',
    tagline: 'Indoor top-rope / bouldering with rest — ~6.5–7.0 MET average',
    category: 'Adventure',
    accent: 'var(--accent)',
    met: 6.75,
    impactBase: 30,
    inputs: [intensityInput(5)],
  },
  {
    id: 'dancing',
    name: 'Dancing',
    tagline: 'Moderate aerobic / social dancing — ~5.5 MET',
    category: 'Recreation',
    accent: 'var(--accent)',
    met: 5.5,
    impactBase: 40,
    inputs: [intensityInput(5)],
  },
  {
    id: 'boxing',
    name: 'Boxing',
    tagline: 'Heavy bag, moderate pace — ~7.5 MET',
    category: 'Combat',
    accent: 'var(--accent)',
    met: 7.5,
    impactBase: 45,
    inputs: [intensityInput(5)],
  },
  {
    id: 'tennis',
    name: 'Tennis',
    tagline: 'Doubles, recreational — ~6.0 MET',
    category: 'Racquet Sports',
    accent: 'var(--accent)',
    met: 6.0,
    impactBase: 50,
    inputs: [intensityInput(5)],
  },
]

export const EXTRA_CATEGORIES = [...new Set(EXTRAS.map((e) => e.category))]

export function getExtra(id: string): ExtraActivity | undefined {
  return EXTRAS.find((e) => e.id === id)
}

export function searchExtras(query: string): ExtraActivity[] {
  const q = query.trim().toLowerCase()
  if (!q) return EXTRAS
  return EXTRAS.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      e.tagline.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q),
  )
}

export function computeMarginalSteps(
  activityId: ActivityId,
  values: Record<string, number>,
  profile: UserProfile,
  session: Pick<MachineSession, 'brandId' | 'equipmentPresetId'>,
  inputs: MachineInput[],
): { label: string; expression: string; result: string }[] {
  const base = calculateBurnRate(activityId, values, profile, session)
  const steps: { label: string; expression: string; result: string }[] = []

  for (const input of inputs) {
    if (values[input.key] === undefined) continue
    const bumped = Math.min(input.max, values[input.key] + input.step)
    if (bumped === values[input.key]) continue

    const next = calculateBurnRate(activityId, { ...values, [input.key]: bumped }, profile, session)
    const deltaSession = Math.round((next.caloriesPerMin - base.caloriesPerMin) * profile.durationMin * 10) / 10
    const deltaMin = Math.round((next.caloriesPerMin - base.caloriesPerMin) * 100) / 100

    if (deltaMin > 0) {
      steps.push({
        label: `${input.label} sensitivity`,
        expression: `Each +${input.step} ${input.unit} → +${deltaMin} kcal/min`,
        result: `+${deltaSession} kcal per ${profile.durationMin} min session`,
      })
    }
  }

  return steps
}
