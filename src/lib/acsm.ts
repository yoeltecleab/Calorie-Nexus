/**
 * ACSM metabolic equations for treadmill exercise.
 * Source: American College of Sports Medicine, Guidelines for Exercise Testing and Prescription.
 *
 * Walking (speed < 134 m/min):  VO₂ = (0.1 × S) + (1.8 × S × G) + 3.5
 * Running (speed ≥ 134 m/min):  VO₂ = (0.2 × S) + (0.9 × S × G) + 3.5
 * S = speed (m/min), G = grade (decimal), VO₂ in ml·kg⁻¹·min⁻¹
 * kcal/min = (VO₂ × body mass kg) / 200
 */

const WALK_RUN_THRESHOLD_MPM = 134 // ~5.0 mph

export function mphToMpm(mph: number): number {
  return mph * 26.8224
}

export function isWalkingSpeed(mph: number): boolean {
  return mphToMpm(mph) < WALK_RUN_THRESHOLD_MPM
}

export interface AcsmResult {
  vo2: number
  met: number
  kcalPerMin: number
  mode: 'walking' | 'running'
  formula: string
  steps: { label: string; expression: string; result: string }[]
}

export function acsmTreadmill(
  speedMph: number,
  inclinePct: number,
  weightKg: number,
): AcsmResult {
  const S = mphToMpm(Math.max(0, speedMph))
  const G = inclinePct / 100
  const walking = S < WALK_RUN_THRESHOLD_MPM && speedMph > 0

  let vo2: number
  let formula: string
  const steps: AcsmResult['steps'] = [
    {
      label: 'Convert speed',
      expression: `S = ${speedMph} mph × 26.8224`,
      result: `${S.toFixed(1)} m/min`,
    },
    {
      label: 'Grade',
      expression: `G = ${inclinePct}% ÷ 100`,
      result: G.toFixed(3),
    },
  ]

  if (speedMph <= 0) {
    vo2 = 3.5
    formula = 'Resting: VO₂ = 3.5 ml·kg⁻¹·min⁻¹'
    steps.push({ label: 'Rest', expression: 'VO₂ = 3.5', result: '3.5' })
  } else if (walking) {
    vo2 = 0.1 * S + 1.8 * S * G + 3.5
    formula = 'Walking: VO₂ = (0.1×S) + (1.8×S×G) + 3.5'
    steps.push(
      {
        label: 'ACSM walking',
        expression: `(0.1×${S.toFixed(1)}) + (1.8×${S.toFixed(1)}×${G.toFixed(3)}) + 3.5`,
        result: `${vo2.toFixed(2)} ml·kg⁻¹·min⁻¹`,
      },
    )
  } else {
    vo2 = 0.2 * S + 0.9 * S * G + 3.5
    formula = 'Running: VO₂ = (0.2×S) + (0.9×S×G) + 3.5'
    steps.push(
      {
        label: 'ACSM running',
        expression: `(0.2×${S.toFixed(1)}) + (0.9×${S.toFixed(1)}×${G.toFixed(3)}) + 3.5`,
        result: `${vo2.toFixed(2)} ml·kg⁻¹·min⁻¹`,
      },
    )
  }

  const met = vo2 / 3.5
  const kcalPerMin = (vo2 * weightKg) / 200

  steps.push(
    { label: 'MET', expression: 'MET = VO₂ ÷ 3.5', result: met.toFixed(2) },
    {
      label: 'Energy rate',
      expression: `kcal/min = (VO₂ × ${weightKg.toFixed(1)} kg) ÷ 200`,
      result: `${kcalPerMin.toFixed(2)} kcal/min`,
    },
  )

  return {
    vo2,
    met,
    kcalPerMin,
    mode: walking ? 'walking' : 'running',
    formula,
    steps,
  }
}

export function findEquivalentInclineWalk(
  sourceSpeed: number,
  sourceIncline: number,
  targetIncline: number,
  weightKg: number,
): { speed: number; kcalPerMin: number } {
  const target = acsmTreadmill(sourceSpeed, sourceIncline, weightKg).kcalPerMin
  if (target <= 0) return { speed: 0, kcalPerMin: 0 }

  let lo = 0.5
  let hi = 5.0
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    const burn = acsmTreadmill(mid, targetIncline, weightKg).kcalPerMin
    if (burn < target) lo = mid
    else hi = mid
  }
  const speed = Math.round(((lo + hi) / 2) * 10) / 10
  return { speed, kcalPerMin: acsmTreadmill(speed, targetIncline, weightKg).kcalPerMin }
}
