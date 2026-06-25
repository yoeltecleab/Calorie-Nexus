import type { ActivityId } from '../types'
import { isTreadmillActivity } from './treadmill'

export type MuscleId =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'lower_back'
  | 'lats'
  | 'traps'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves'
  | 'hip_flexors'

export interface MuscleRegion {
  id: MuscleId
  label: string
  side: 'front' | 'back' | 'both'
}

export const MUSCLE_REGIONS: MuscleRegion[] = [
  { id: 'chest', label: 'Chest', side: 'front' },
  { id: 'shoulders', label: 'Shoulders', side: 'both' },
  { id: 'biceps', label: 'Biceps', side: 'front' },
  { id: 'triceps', label: 'Triceps', side: 'back' },
  { id: 'forearms', label: 'Forearms', side: 'both' },
  { id: 'abs', label: 'Abs', side: 'front' },
  { id: 'obliques', label: 'Obliques', side: 'front' },
  { id: 'lats', label: 'Lats', side: 'back' },
  { id: 'traps', label: 'Traps', side: 'back' },
  { id: 'lower_back', label: 'Lower back', side: 'back' },
  { id: 'glutes', label: 'Glutes', side: 'back' },
  { id: 'quads', label: 'Quads', side: 'front' },
  { id: 'hamstrings', label: 'Hamstrings', side: 'back' },
  { id: 'calves', label: 'Calves', side: 'both' },
  { id: 'hip_flexors', label: 'Hip flexors', side: 'front' },
]

type Profile = Partial<Record<MuscleId, number>>

function mergeProfiles(...parts: Profile[]): Profile {
  const out: Profile = {}
  for (const p of parts) {
    for (const [k, v] of Object.entries(p)) {
      const id = k as MuscleId
      out[id] = Math.max(out[id] ?? 0, v)
    }
  }
  return out
}

function scaleProfile(base: Profile, factor: number): Profile {
  const out: Profile = {}
  for (const [k, v] of Object.entries(base)) {
    out[k as MuscleId] = Math.min(1, v * factor)
  }
  return out
}

const TREADMILL_PROFILE: Profile = {
  quads: 0.55,
  hamstrings: 0.45,
  glutes: 0.4,
  calves: 0.5,
  hip_flexors: 0.35,
  abs: 0.25,
}

const BASE: Partial<Record<ActivityId, Profile>> = {
  'treadmill-incline-walk': TREADMILL_PROFILE,
  'treadmill-jogging': TREADMILL_PROFILE,
  'treadmill-running': TREADMILL_PROFILE,
  'stair-climber': { glutes: 0.75, quads: 0.7, calves: 0.65, hamstrings: 0.5, hip_flexors: 0.45 },
  elliptical: { quads: 0.6, glutes: 0.55, hamstrings: 0.4, calves: 0.45, shoulders: 0.25, forearms: 0.2 },
  rowing: { lats: 0.7, traps: 0.5, biceps: 0.55, forearms: 0.45, quads: 0.4, hamstrings: 0.35, glutes: 0.3, lower_back: 0.5 },
  'stationary-bike': { quads: 0.75, hamstrings: 0.5, glutes: 0.45, calves: 0.4 },
  'arc-trainer': { glutes: 0.65, quads: 0.6, hamstrings: 0.45, calves: 0.5 },
  'outdoor-walk': { quads: 0.4, hamstrings: 0.3, glutes: 0.3, calves: 0.35 },
  'outdoor-run': { quads: 0.65, hamstrings: 0.55, glutes: 0.5, calves: 0.6, hip_flexors: 0.4 },
  'outdoor-cycle': { quads: 0.7, hamstrings: 0.45, glutes: 0.4, calves: 0.35 },
  hiking: { quads: 0.55, glutes: 0.5, hamstrings: 0.45, calves: 0.5, hip_flexors: 0.35 },
  'swimming-laps': { lats: 0.65, shoulders: 0.6, triceps: 0.45, abs: 0.4, quads: 0.3 },
  'jump-rope': { calves: 0.75, quads: 0.55, shoulders: 0.4, forearms: 0.35, abs: 0.45 },
  basketball: { quads: 0.6, calves: 0.55, glutes: 0.45, shoulders: 0.35 },
  soccer: { quads: 0.65, hamstrings: 0.5, calves: 0.55, hip_flexors: 0.4 },
  yoga: { abs: 0.35, obliques: 0.3, shoulders: 0.25, hamstrings: 0.3, glutes: 0.25 },
  hiit: { quads: 0.6, glutes: 0.5, abs: 0.5, shoulders: 0.4, calves: 0.45 },
  'rock-climbing': { lats: 0.7, forearms: 0.75, biceps: 0.6, shoulders: 0.55, abs: 0.5 },
  dancing: { quads: 0.45, glutes: 0.45, calves: 0.4, abs: 0.35, hip_flexors: 0.35 },
  boxing: { shoulders: 0.6, triceps: 0.5, abs: 0.55, quads: 0.45, calves: 0.4 },
  tennis: { quads: 0.5, calves: 0.45, shoulders: 0.45, forearms: 0.5, obliques: 0.4 },
}

function norm(value: number, min: number, max: number): number {
  if (max <= min) return 0
  return Math.max(0, Math.min(1, (value - min) / (max - min)))
}

function applyTreadmillMods(profile: Profile, values: Record<string, number>): Profile {
  const speed = values.speed ?? 3.5
  const incline = values.incline ?? 0
  const speedF = 0.85 + norm(speed, 0, 12) * 0.35
  const inclineF = 1 + norm(incline, 0, 20) * 0.45
  const legBoost = scaleProfile(
    { glutes: 0.5, hamstrings: 0.45, calves: 0.4, quads: 0.35, hip_flexors: 0.3 },
    inclineF - 0.2,
  )
  const runBoost =
    speed >= 5
      ? scaleProfile({ quads: 0.3, hamstrings: 0.35, calves: 0.35, hip_flexors: 0.25 }, norm(speed, 5, 10))
      : {}
  return mergeProfiles(scaleProfile(profile, speedF), legBoost, runBoost)
}

function applyResistance(profile: Profile, resistance: number, max = 20, muscles: MuscleId[]): Profile {
  const f = 0.9 + norm(resistance, 1, max) * 0.4
  const boost: Profile = {}
  for (const m of muscles) boost[m] = (profile[m] ?? 0.3) * (f - 0.5)
  return mergeProfiles(profile, boost)
}

function applyLevel(profile: Profile, level: number): Profile {
  const f = 0.85 + norm(level, 1, 20) * 0.4
  return scaleProfile(profile, f)
}

export interface MuscleHeatResult {
  activations: Record<MuscleId, number>
  topMuscles: { id: MuscleId; label: string; value: number }[]
  intensityNote: string
}

export function computeMuscleHeat(
  activityId: ActivityId,
  values: Record<string, number>,
  met: number,
): MuscleHeatResult {
  let profile: Profile = { ...(BASE[activityId] ?? (isTreadmillActivity(activityId) ? TREADMILL_PROFILE : { quads: 0.4, glutes: 0.35, abs: 0.3 })) }
  const metScale = 0.75 + norm(met, 3, 14) * 0.5
  profile = scaleProfile(profile, metScale)

  switch (activityId) {
    case 'treadmill-incline-walk':
    case 'treadmill-jogging':
    case 'treadmill-running':
      profile = applyTreadmillMods(profile, values)
      break
    case 'stair-climber':
      profile = applyLevel(profile, values.level ?? 10)
      break
    case 'elliptical':
      profile = applyResistance(profile, values.resistance ?? 8, 20, ['quads', 'glutes', 'hamstrings'])
      profile = mergeProfiles(profile, scaleProfile({ calves: 0.3 }, norm(values.rpm ?? 65, 40, 120)))
      break
    case 'rowing':
      profile = applyResistance(profile, values.resistance ?? 5, 10, ['lats', 'biceps', 'lower_back'])
      profile = mergeProfiles(profile, scaleProfile({ forearms: 0.35 }, norm(values.strokesPerMin ?? 28, 18, 40)))
      break
    case 'stationary-bike':
    case 'arc-trainer':
      profile = applyResistance(profile, values.resistance ?? 10, 20, ['quads', 'hamstrings', 'glutes'])
      profile = mergeProfiles(profile, scaleProfile({ calves: 0.25 }, norm(values.rpm ?? 80, 50, 120)))
      break
    case 'outdoor-walk':
    case 'outdoor-run':
      profile = applyTreadmillMods(profile, { speed: values.speed ?? 3.5, incline: 0 })
      break
    case 'outdoor-cycle':
      profile = mergeProfiles(profile, scaleProfile({ quads: 0.4, calves: 0.2 }, norm(values.speed ?? 12, 8, 20)))
      break
    case 'hiking':
      profile = mergeProfiles(
        profile,
        scaleProfile({ glutes: 0.4, hamstrings: 0.35, calves: 0.35 }, norm(values.grade ?? 8, 0, 25)),
      )
      break
    default:
      if (values.intensity) {
        profile = scaleProfile(profile, 0.7 + norm(values.intensity, 1, 10) * 0.5)
      }
      if (values.pace) {
        profile = scaleProfile(profile, 0.7 + norm(values.pace, 1, 10) * 0.5)
      }
      if (values.skipsPerMin) {
        profile = mergeProfiles(profile, scaleProfile({ calves: 0.5, quads: 0.3 }, norm(values.skipsPerMin, 80, 160)))
      }
  }

  const activations = {} as Record<MuscleId, number>
  for (const region of MUSCLE_REGIONS) {
    activations[region.id] = Math.round(Math.min(100, (profile[region.id] ?? 0.08) * 100))
  }

  const topMuscles = MUSCLE_REGIONS.map((r) => ({
    id: r.id,
    label: r.label,
    value: activations[r.id],
  }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const parts: string[] = []
  if (values.speed != null) parts.push(`speed ${values.speed}`)
  if (values.incline != null) parts.push(`incline ${values.incline}%`)
  if (values.resistance != null) parts.push(`resistance ${values.resistance}`)
  if (values.level != null) parts.push(`level ${values.level}`)
  if (values.intensity != null) parts.push(`effort ${values.intensity}/10`)
  if (values.rpm != null) parts.push(`${values.rpm} rpm`)
  if (values.strokesPerMin != null) parts.push(`${values.strokesPerMin} spm`)

  return {
    activations,
    topMuscles,
    intensityNote: parts.length ? `Scaled for ${parts.join(', ')} · ${met.toFixed(1)} MET` : `${met.toFixed(1)} MET`,
  }
}

import { workoutHeatColor } from './muscleMap/heatmapColor'

export { workoutHeatColor as heatColor }
