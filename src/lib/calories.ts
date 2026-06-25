import type { ActivityId, BurnResult, FormulaStep, MachineSession, UserProfile } from '../types'
import { acsmTreadmill } from './acsm'
import { resolveStepsPerMin } from './brands'
import { getPreset } from './gymPresets'
import { calculateEpoc } from './epoc'
import { getExtra, computeMarginalSteps } from './extras'
import { getActivityMeta } from './machines'
import { calculateImpact } from './impact'

export function toKg(weight: number, unit: 'lbs' | 'kg'): number {
  return unit === 'lbs' ? weight * 0.453592 : weight
}

function sessionBrand(session?: Pick<MachineSession, 'brandId' | 'equipmentPresetId'>): string | undefined {
  if (session?.brandId) return session.brandId
  if (session?.equipmentPresetId) return getPreset(session.equipmentPresetId)?.brandId
  return undefined
}

function buildBurn(
  met: number,
  weightKg: number,
  durationMin: number,
  formulas: FormulaStep[],
  vo2?: number,
): Pick<BurnResult, 'calories' | 'caloriesPerMin' | 'met' | 'vo2' | 'formulas'> {
  const caloriesPerMin = (met * 3.5 * weightKg) / 200
  return {
    calories: Math.round(caloriesPerMin * durationMin),
    caloriesPerMin: Math.round(caloriesPerMin * 100) / 100,
    met: Math.round(met * 100) / 100,
    vo2,
    formulas,
  }
}

function stairMet(stepsPerMin: number): { met: number; formulas: FormulaStep[] } {
  const met = Math.max(4, Math.min(16, 4.5 + stepsPerMin * 0.055))
  return {
    met,
    formulas: [
      {
        label: 'Stair climbing MET model',
        expression: 'MET = 4.5 + (steps/min × 0.055)',
        result: `${met.toFixed(2)} MET`,
        source: 'Compendium of Physical Activities (2011)',
      },
      { label: 'Steps per minute', expression: `SPM = ${stepsPerMin}`, result: `${stepsPerMin} spm` },
    ],
  }
}

const EXTRAS_MET: Record<string, { met: number; name: string; code: string }> = {
  hiking: { met: 6.0, name: 'Hiking cross-country', code: '17080' },
  'swimming-laps': { met: 6.0, name: 'Swimming laps freestyle moderate', code: '18220' },
  'jump-rope': { met: 8.8, name: 'Rope jumping slow-moderate', code: '15530' },
  basketball: { met: 6.5, name: 'Basketball shootaround', code: '15050' },
  soccer: { met: 7.0, name: 'Soccer casual', code: '15610' },
  yoga: { met: 3.0, name: 'Yoga Hatha', code: '02150' },
  hiit: { met: 8.0, name: 'Circuit intervals session average', code: '02040' },
  'rock-climbing': { met: 6.75, name: 'Rock climbing with rest', code: '17120' },
  dancing: { met: 5.5, name: 'Dancing aerobic', code: '03015' },
  boxing: { met: 7.5, name: 'Boxing heavy bag', code: '15070' },
  tennis: { met: 6.0, name: 'Tennis doubles recreational', code: '15675' },
}

export function computeBase(
  activityId: ActivityId,
  values: Record<string, number>,
  profile: UserProfile,
  session?: Pick<MachineSession, 'brandId' | 'equipmentPresetId'>,
): Pick<BurnResult, 'calories' | 'caloriesPerMin' | 'met' | 'vo2' | 'formulas'> {
  const weightKg = toKg(profile.weight, profile.weightUnit)
  const brandId = sessionBrand(session)
  const preset = session?.equipmentPresetId ? getPreset(session.equipmentPresetId) : undefined

  switch (activityId) {
    case 'treadmill-incline-walk':
    case 'treadmill-jogging':
    case 'treadmill-running': {
      const acsm = acsmTreadmill(values.speed ?? 3.5, values.incline ?? 0, weightKg)
      return buildBurn(acsm.met, weightKg, profile.durationMin, [
        { label: 'Equation', expression: acsm.formula, result: '', source: 'ACSM Guidelines (11th ed.)' },
        ...acsm.steps.map((s) => ({ ...s })),
        {
          label: 'Session total',
          expression: `kcal = ${acsm.kcalPerMin.toFixed(2)} × ${profile.durationMin} min`,
          result: `${Math.round(acsm.kcalPerMin * profile.durationMin)} kcal`,
        },
      ], acsm.vo2)
    }
    case 'stair-climber': {
      const spm = resolveStepsPerMin(brandId, values.level ?? 5)
      const { met, formulas } = stairMet(spm)
      const presetLabel = preset ? [{ label: 'Gym equipment', expression: preset.label, result: `${spm} spm @ level ${values.level}` }] : []
      const brandLabel = brandId && !preset
        ? [{ label: 'Brand level mapping', expression: `Level ${values.level} → ${spm} steps/min`, result: `${spm} spm` }]
        : []
      return buildBurn(met, weightKg, profile.durationMin, [...presetLabel, ...brandLabel, ...formulas])
    }
    case 'elliptical': {
      const met = Math.max(4, Math.min(14, 4.5 + values.rpm / 25 + values.resistance * 0.2 + (values.incline ?? 0) * 0.06))
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Elliptical MET model', expression: 'MET = 4.5 + RPM/25 + resistance×0.2 + incline×0.06',
        result: `${met.toFixed(2)} MET`, source: 'Compendium + resistance scaling',
      }])
    }
    case 'rowing': {
      const met = 6 + values.strokesPerMin * 0.15 + values.resistance * 0.35
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Rowing MET model', expression: 'MET = 6 + SPM×0.15 + damper×0.35',
        result: `${met.toFixed(2)} MET`, source: 'Compendium 15380 rowing',
      }])
    }
    case 'stationary-bike': {
      const met = 3.5 + values.rpm / 20 + values.resistance * 0.22
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Cycling MET model', expression: 'MET = 3.5 + RPM/20 + resistance×0.22',
        result: `${met.toFixed(2)} MET`, source: 'Compendium cycling 50–100W',
      }])
    }
    case 'arc-trainer': {
      const met = 5 + values.rpm / 22 + values.resistance * 0.16 + (values.incline ?? 0) * 0.08
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Arc trainer MET model', expression: 'MET = 5 + strides/22 + resistance×0.16 + incline×0.08',
        result: `${met.toFixed(2)} MET`, source: 'Compendium elliptical-adjacent',
      }])
    }
    case 'outdoor-walk':
    case 'outdoor-run': {
      const incline = activityId === 'outdoor-walk' ? 0 : 0
      const acsm = acsmTreadmill(values.speed ?? 3.5, incline, weightKg)
      return buildBurn(acsm.met, weightKg, profile.durationMin, [
        { label: 'Outdoor pace (ACSM)', expression: acsm.formula, result: `${values.speed} mph`, source: 'ACSM Guidelines (11th ed.)' },
        ...acsm.steps.map((s) => ({ ...s })),
      ], acsm.vo2)
    }
    case 'outdoor-cycle': {
      const met = Math.max(4, Math.min(16, 3 + (values.speed ?? 12) * 0.35))
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Cycling speed model', expression: 'MET ≈ 3 + speed(mph) × 0.35',
        result: `${met.toFixed(2)} MET @ ${values.speed} mph`, source: 'Compendium cycling codes 01010–01018',
      }])
    }
    case 'hiking': {
      const base = EXTRAS_MET.hiking
      const gradeBoost = 1 + (values.grade ?? 0) * 0.02
      const intensityMult = values.intensity ? values.intensity / 5 : 1
      const met = base.met * gradeBoost * intensityMult
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Hiking MET', expression: `${base.name} × grade factor × effort`,
        result: `${met.toFixed(2)} MET`, source: `Compendium ${base.code}`,
      }])
    }
    case 'jump-rope': {
      const base = EXTRAS_MET['jump-rope']
      const refSpm = 95
      const met = base.met * ((values.skipsPerMin ?? refSpm) / refSpm)
      return buildBurn(Math.min(14, met), weightKg, profile.durationMin, [{
        label: 'Jump rope cadence', expression: `MET scales with skips/min (ref ${refSpm} spm)`,
        result: `${met.toFixed(2)} MET @ ${values.skipsPerMin} spm`, source: `Compendium ${base.code}`,
      }])
    }
    case 'swimming-laps': {
      const base = EXTRAS_MET['swimming-laps']
      const met = base.met * ((values.pace ?? 6) / 6)
      return buildBurn(met, weightKg, profile.durationMin, [{
        label: 'Swimming effort', expression: 'MET scales with pace effort',
        result: `${met.toFixed(2)} MET`, source: `Compendium ${base.code}`,
      }])
    }
    default: {
      const extra = EXTRAS_MET[activityId] ?? getExtra(activityId)
      const baseMet = ('met' in (extra ?? {}) ? (extra as { met: number }).met : 6)
      const intensityMult = values.intensity ? values.intensity / 5 : 1
      const met = baseMet * intensityMult
      const meta = EXTRAS_MET[activityId]
      return buildBurn(met, weightKg, profile.durationMin, [
        {
          label: 'Compendium MET',
          expression: `${meta?.name ?? activityId} (code ${meta?.code ?? '—'})`,
          result: `${met.toFixed(2)} MET`,
          source: 'Compendium of Physical Activities (2011)',
        },
        {
          label: 'Energy expenditure',
          expression: 'kcal/min = (MET × 3.5 × kg) ÷ 200',
          result: `${((met * 3.5 * weightKg) / 200).toFixed(2)} kcal/min`,
        },
      ])
    }
  }
}

export function calculateBurnRate(
  activityId: ActivityId,
  values: Record<string, number>,
  profile: UserProfile,
  session?: Pick<MachineSession, 'brandId' | 'equipmentPresetId'>,
) {
  return computeBase(activityId, values, profile, session)
}

export function calculateBurn(
  activityId: ActivityId,
  values: Record<string, number>,
  profile: UserProfile,
  session?: MachineSession,
): BurnResult {
  const weightKg = toKg(profile.weight, profile.weightUnit)
  const base = computeBase(activityId, values, profile, session)
  const impact = calculateImpact(activityId, values, weightKg)
  const epoc = calculateEpoc(base.calories, base.met, profile.durationMin)

  const meta = getActivityMeta(activityId)
  const inputs = meta?.inputs ?? []
  const marginals = computeMarginalSteps(activityId, values, profile, session ?? {}, inputs)

  return {
    ...base,
    epoc: epoc.bonus,
    epocPercent: epoc.percent,
    totalWithEpoc: base.calories + epoc.bonus,
    impactScore: impact.score,
    impactLevel: impact.level,
    impactLabel: impact.label,
    formulas: [
      ...base.formulas,
      ...marginals.map((m) => ({ ...m, source: 'Marginal rate of change' })),
      {
        label: 'EPOC afterburn',
        expression: `${epoc.percent}% × ${base.calories} kcal over ~${epoc.durationHours}h`,
        result: `+${epoc.bonus} kcal`,
        source: epoc.source,
      },
    ],
  }
}
