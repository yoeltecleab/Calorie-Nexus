import type { ActivityId, ImpactLevel } from '../types'
import { acsmTreadmill, isWalkingSpeed } from './acsm'
import { isTreadmillActivity } from './treadmill'

/**
 * Joint stress / impact index (0–100).
 * Treadmill: derived from speed-based vertical loading estimates (walking ~1.1×BW, running ~2.5×BW).
 * Non-treadmill: equipment-specific low-impact baselines from biomechanics literature.
 */

export interface ImpactResult {
  score: number
  level: ImpactLevel
  label: string
  detail: string
}

function levelFromScore(score: number): ImpactLevel {
  if (score <= 33) return 'low'
  if (score <= 66) return 'medium'
  return 'high'
}

function treadmillImpact(speedMph: number, inclinePct: number): ImpactResult {
  if (speedMph <= 0) {
    return { score: 0, level: 'low', label: 'None', detail: 'At rest on belt' }
  }

  let score: number
  if (isWalkingSpeed(speedMph)) {
    score = 12 + speedMph * 6 + inclinePct * 0.15
  } else if (speedMph < 6.5) {
    score = 38 + (speedMph - 5) * 12
  } else {
    score = 58 + (speedMph - 6.5) * 7
  }

  score = Math.max(5, Math.min(95, score - inclinePct * 0.25))

  const level = levelFromScore(score)
  const labels: Record<ImpactLevel, string> = {
    low: 'Low Impact',
    medium: 'Medium Impact',
    high: 'High Impact',
  }

  return {
    score: Math.round(score),
    level,
    label: labels[level],
    detail: isWalkingSpeed(speedMph)
      ? `Walking at ${speedMph} mph — ground reaction ~1.1–1.5× body weight`
      : `Running at ${speedMph} mph — ground reaction ~2.5–3× body weight`,
  }
}

const STATIC_IMPACT: Partial<Record<ActivityId, { score: number; detail: string }>> = {
  'stair-climber': { score: 55, detail: 'Moderate knee/ankle loading per step' },
  elliptical: { score: 18, detail: 'Low impact — feet stay on pedals' },
  rowing: { score: 22, detail: 'Low impact — seated pulling motion' },
  'stationary-bike': { score: 8, detail: 'Minimal joint impact' },
  'arc-trainer': { score: 15, detail: 'Glide path reduces peak loading' },
  'outdoor-walk': { score: 20, detail: 'Natural gait, moderate loading' },
  'outdoor-run': { score: 72, detail: 'Pavement running — high peak forces' },
  'outdoor-cycle': { score: 6, detail: 'Non weight-bearing' },
  hiking: { score: 35, detail: 'Variable terrain, moderate loading' },
  'swimming-laps': { score: 2, detail: 'Buoyancy eliminates impact' },
  'jump-rope': { score: 78, detail: 'High repetitive landing forces' },
  basketball: { score: 68, detail: 'Cutting and jumping' },
  soccer: { score: 65, detail: 'Running with direction changes' },
  yoga: { score: 10, detail: 'Controlled low-load poses' },
  hiit: { score: 60, detail: 'Mixed plyometric loading' },
  'rock-climbing': { score: 30, detail: 'Upper body dominant, low landing' },
  dancing: { score: 40, detail: 'Moderate foot impact' },
  boxing: { score: 45, detail: 'Footwork with moderate loading' },
  tennis: { score: 50, detail: 'Lateral movement and stops' },
}

export function calculateImpact(
  activityId: ActivityId,
  values: Record<string, number>,
  weightKg: number,
): ImpactResult {
  if (isTreadmillActivity(activityId)) {
    return treadmillImpact(values.speed ?? 0, values.incline ?? 0)
  }

  const base = STATIC_IMPACT[activityId] ?? { score: 30, detail: 'Moderate activity' }
  const weightFactor = 1 + (weightKg - 70) * 0.003
  const score = Math.round(Math.min(100, base.score * weightFactor))
  const level = levelFromScore(score)

  return {
    score,
    level,
    label: level === 'low' ? 'Low Impact' : level === 'medium' ? 'Medium Impact' : 'High Impact',
    detail: base.detail,
  }
}

export function compareImpactBenefit(
  sourceSpeed: number,
  sourceIncline: number,
  targetSpeed: number,
  targetIncline: number,
  weightKg: number,
): { reduction: number; source: ImpactResult; target: ImpactResult; calorieRatio: number } {
  const source = treadmillImpact(sourceSpeed, sourceIncline)
  const target = treadmillImpact(targetSpeed, targetIncline)
  const sourceCal = acsmTreadmill(sourceSpeed, sourceIncline, weightKg).kcalPerMin
  const targetCal = acsmTreadmill(targetSpeed, targetIncline, weightKg).kcalPerMin
  const calorieRatio = sourceCal > 0 ? targetCal / sourceCal : 0

  return {
    reduction: Math.max(0, Math.round(((source.score - target.score) / source.score) * 100)),
    source,
    target,
    calorieRatio,
  }
}
