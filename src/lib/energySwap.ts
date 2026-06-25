import type { EnergySwapResult, UserProfile } from '../types'
import { acsmTreadmill, findEquivalentInclineWalk } from './acsm'
import { compareImpactBenefit } from './impact'
import { toKg } from './calories'

export function computeEnergySwap(
  sourceSpeed: number,
  sourceIncline: number,
  targetIncline: number,
  profile: UserProfile,
): EnergySwapResult {
  const weightKg = toKg(profile.weight, profile.weightUnit)
  const source = acsmTreadmill(sourceSpeed, sourceIncline, weightKg)
  const equiv = findEquivalentInclineWalk(sourceSpeed, sourceIncline, targetIncline, weightKg)
  const impact = compareImpactBenefit(
    sourceSpeed,
    sourceIncline,
    equiv.speed,
    targetIncline,
    weightKg,
  )

  return {
    sourceSpeed,
    sourceIncline,
    targetSpeed: equiv.speed,
    targetIncline,
    matchedCaloriesPerMin: source.kcalPerMin,
    calorieMatchPercent: Math.round(impact.calorieRatio * 100),
    impactReduction: impact.reduction,
    sourceImpact: impact.source.score,
    targetImpact: impact.target.score,
  }
}
