export type MachineId =
  | 'treadmill-incline-walk'
  | 'treadmill-jogging'
  | 'treadmill-running'
  | 'stair-climber'
  | 'elliptical'
  | 'rowing'
  | 'stationary-bike'
  | 'arc-trainer'

export type ExtraActivityId =
  | 'outdoor-walk'
  | 'outdoor-run'
  | 'outdoor-cycle'
  | 'hiking'
  | 'swimming-laps'
  | 'jump-rope'
  | 'basketball'
  | 'soccer'
  | 'yoga'
  | 'hiit'
  | 'rock-climbing'
  | 'dancing'
  | 'boxing'
  | 'tennis'

export type ActivityId = MachineId | ExtraActivityId

export type InputType = 'number' | 'slider' | 'select'

export type ImpactLevel = 'low' | 'medium' | 'high'

export type ThemeId =
  | 'abyss'
  | 'void'
  | 'nebula'
  | 'midnight'
  | 'eclipse'
  | 'crimson'
  | 'forest'
  | 'fusion'
  | 'ink'
  | 'dusk'
  | 'graphite'
  | 'dawn'
  | 'frost'
  | 'paper'
  | 'sand'
  | 'sky'
  | 'mint'
  | 'pearl'

export type ThemeTier = 'dark' | 'mid' | 'light'

export interface MachineInput {
  key: string
  label: string
  unit: string
  type: InputType
  min: number
  max: number
  step: number
  default: number
  hint?: string
}

export interface MachineDefinition {
  id: MachineId
  name: string
  tagline: string
  category: 'cardio' | 'climb' | 'hybrid'
  accent: string
  supportsBrand: boolean
  inputs: MachineInput[]
}

export interface ExtraActivity {
  id: ExtraActivityId
  name: string
  tagline: string
  category: string
  accent: string
  met: number
  inputs?: MachineInput[]
  impactBase: number
}

export interface BrandProfile {
  id: string
  name: string
  manufacturer: string
  gyms: string[]
  levelToSpm: (level: number) => number
  maxLevel: number
  notes: string
}

export interface GymChain {
  id: string
  name: string
  likelyBrands: Record<string, string>
}

export interface MachineSession {
  id: string
  machineId: ActivityId
  brandId?: string
  equipmentPresetId?: string
  values: Record<string, number>
  isExtra?: boolean
}

export interface FormulaStep {
  label: string
  expression: string
  result: string
  source?: string
}

export interface BurnResult {
  calories: number
  caloriesPerMin: number
  met: number
  vo2?: number
  epoc: number
  epocPercent: number
  totalWithEpoc: number
  impactScore: number
  impactLevel: ImpactLevel
  impactLabel: string
  formulas: FormulaStep[]
}

export interface UserProfile {
  weight: number
  weightUnit: 'lbs' | 'kg'
  durationMin: number
}

export interface EnergySwapResult {
  sourceSpeed: number
  sourceIncline: number
  targetSpeed: number
  targetIncline: number
  matchedCaloriesPerMin: number
  calorieMatchPercent: number
  impactReduction: number
  sourceImpact: number
  targetImpact: number
}

export interface ThemeDefinition {
  id: ThemeId
  label: string
  description: string
  preview: string
  tier: ThemeTier
  vars: Record<string, string>
}

export interface SavedComparison {
  id: string
  name: string
  savedAt: string
  profile: UserProfile
  sessions: MachineSession[]
}
