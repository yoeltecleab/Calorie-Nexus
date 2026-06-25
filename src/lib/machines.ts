import type { MachineDefinition, MachineInput } from '../types'
import { getExtra } from './extras'
import { TREADMILL_MACHINE_IDS } from './treadmill'

const TREADMILL_INPUTS: Omit<MachineInput, 'default'>[] = [
  { key: 'speed', label: 'Speed', unit: 'mph', type: 'slider', min: 0, max: 25, step: 0.1 },
  { key: 'incline', label: 'Incline', unit: '%', type: 'slider', min: 0, max: 20, step: 0.5 },
]

function treadmillInputs(speed: number, incline: number): MachineInput[] {
  return TREADMILL_INPUTS.map((input) => ({
    ...input,
    default: input.key === 'speed' ? speed : incline,
  }))
}

function treadmillDef(
  id: (typeof TREADMILL_MACHINE_IDS)[number],
  name: string,
  tagline: string,
  speed: number,
  incline: number,
): MachineDefinition {
  return {
    id,
    name,
    tagline,
    category: 'cardio',
    accent: 'var(--accent)',
    supportsBrand: true,
    inputs: treadmillInputs(speed, incline),
  }
}

export const MACHINES: MachineDefinition[] = [
  treadmillDef(
    'treadmill-incline-walk',
    'Incline Walk',
    '12-3-30 style — ~6.0–6.5 MET sustainable for 30 min',
    3.0,
    11,
  ),
  treadmillDef(
    'treadmill-jogging',
    'Jogging',
    '5 mph @ 1% — offsets lack of outdoor air resistance (~8.3 MET)',
    5.0,
    1,
  ),
  treadmillDef(
    'treadmill-running',
    'Running',
    '6 mph @ 1% — true run pace; harder to hold 30 min (~9.8 MET)',
    6.0,
    1,
  ),
  {
    id: 'stair-climber',
    name: 'Stair Climber',
    tagline: 'Level 5 ≈ 60–65 spm — sustainable ~6.5 MET for 30 min',
    category: 'climb',
    accent: 'var(--accent)',
    supportsBrand: true,
    inputs: [
      {
        key: 'level',
        label: 'Machine level',
        unit: 'lvl',
        type: 'slider',
        min: 1,
        max: 20,
        step: 1,
        default: 5,
        hint: 'Level 8+ is typically a 10–15 min effort, not 30',
      },
    ],
  },
  {
    id: 'elliptical',
    name: 'Elliptical',
    tagline: 'Resistance 5, 5% incline, 60 rpm — ~6.0 MET steady state',
    category: 'hybrid',
    accent: 'var(--accent)',
    supportsBrand: true,
    inputs: [
      { key: 'rpm', label: 'Cadence', unit: 'rpm', type: 'slider', min: 40, max: 120, step: 1, default: 60 },
      { key: 'resistance', label: 'Resistance', unit: 'lvl', type: 'slider', min: 1, max: 20, step: 1, default: 5 },
      { key: 'incline', label: 'Incline', unit: '%', type: 'slider', min: 0, max: 20, step: 1, default: 5 },
    ],
  },
  {
    id: 'rowing',
    name: 'Rowing Machine',
    tagline: 'Damper 3–4, 20–22 spm — sustainable steady-state rowing (~7.0 MET)',
    category: 'hybrid',
    accent: 'var(--accent)',
    supportsBrand: true,
    inputs: [
      { key: 'strokesPerMin', label: 'Strokes / min', unit: 'spm', type: 'slider', min: 18, max: 40, step: 1, default: 21 },
      { key: 'resistance', label: 'Damper', unit: 'lvl', type: 'slider', min: 1, max: 10, step: 1, default: 4 },
    ],
  },
  {
    id: 'stationary-bike',
    name: 'Stationary Bike',
    tagline: 'Resistance 5, 70 rpm — ~7.0 MET sustainable cadence',
    category: 'cardio',
    accent: 'var(--accent)',
    supportsBrand: true,
    inputs: [
      { key: 'rpm', label: 'Cadence', unit: 'rpm', type: 'slider', min: 50, max: 120, step: 1, default: 70 },
      { key: 'resistance', label: 'Resistance', unit: 'lvl', type: 'slider', min: 1, max: 20, step: 1, default: 5 },
    ],
  },
  {
    id: 'arc-trainer',
    name: 'Arc Trainer',
    tagline: 'Resistance 5, incline 5, 60–65 strides/min — ~7.0 MET',
    category: 'hybrid',
    accent: 'var(--accent)',
    supportsBrand: true,
    inputs: [
      { key: 'rpm', label: 'Strides / min', unit: 'spm', type: 'slider', min: 50, max: 150, step: 1, default: 62 },
      { key: 'resistance', label: 'Resistance', unit: 'lvl', type: 'slider', min: 1, max: 20, step: 1, default: 5 },
      { key: 'incline', label: 'Incline', unit: 'lvl', type: 'slider', min: 1, max: 20, step: 1, default: 5 },
    ],
  },
]

export function getMachine(id: string): MachineDefinition | undefined {
  return MACHINES.find((m) => m.id === id)
}

export function defaultValues(inputs: { key: string; default: number }[]): Record<string, number> {
  return Object.fromEntries(inputs.map((i) => [i.key, i.default]))
}

export function getActivityMeta(id: string) {
  const machine = getMachine(id)
  if (machine) {
    return {
      name: machine.name,
      subtitle: machine.tagline,
      category: machine.category,
      supportsBrand: machine.supportsBrand,
      inputs: machine.inputs,
      isExtra: false,
    }
  }
  const extra = getExtra(id)
  if (extra) {
    return {
      name: extra.name,
      subtitle: extra.tagline,
      category: extra.category,
      supportsBrand: false,
      inputs: extra.inputs ?? [],
      isExtra: true,
    }
  }
  return null
}

export type ActivityMeta = NonNullable<ReturnType<typeof getActivityMeta>>

export function getInputsForActivity(id: string): MachineInput[] {
  return getActivityMeta(id)?.inputs ?? []
}
