import type { MachineId } from '../types'
import { isTreadmillActivity, TREADMILL_MACHINE_IDS } from './treadmill'
import { STAIR_BRANDS } from './brands'

export interface GymEquipmentPreset {
  id: string
  label: string
  gym: string
  brandId: string
  machines: MachineId[]
}

const TM = [...TREADMILL_MACHINE_IDS] as MachineId[]

/** Gym + brand combos found at popular chains. */
export const GYM_EQUIPMENT_PRESETS: GymEquipmentPreset[] = [
  { id: 'pf-life-fitness', label: 'Planet Fitness — Life Fitness', gym: 'Planet Fitness', brandId: 'life-fitness', machines: [...TM, 'stationary-bike', 'rowing', 'elliptical'] },
  { id: 'pf-stairmaster', label: 'Planet Fitness — StairMaster', gym: 'Planet Fitness', brandId: 'stairmaster', machines: ['stair-climber'] },
  { id: 'pf-precor', label: 'Planet Fitness — Precor', gym: 'Planet Fitness', brandId: 'precor', machines: ['elliptical', 'arc-trainer', 'stair-climber'] },
  { id: 'pf-matrix', label: 'Planet Fitness — Matrix', gym: 'Planet Fitness', brandId: 'matrix', machines: [...TM, 'elliptical', 'stair-climber'] },
  { id: 'af-matrix', label: 'Anytime Fitness — Matrix', gym: 'Anytime Fitness', brandId: 'matrix', machines: [...TM, 'elliptical', 'stair-climber', 'arc-trainer'] },
  { id: 'af-life-fitness', label: 'Anytime Fitness — Life Fitness', gym: 'Anytime Fitness', brandId: 'life-fitness', machines: [...TM, 'stationary-bike', 'rowing'] },
  { id: 'af-stairmaster', label: 'Anytime Fitness — StairMaster', gym: 'Anytime Fitness', brandId: 'stairmaster', machines: ['stair-climber'] },
  { id: 'la-life-fitness', label: 'LA Fitness — Life Fitness', gym: 'LA Fitness', brandId: 'life-fitness', machines: [...TM, 'stationary-bike', 'elliptical'] },
  { id: 'la-stairmaster', label: 'LA Fitness — StairMaster', gym: 'LA Fitness', brandId: 'stairmaster', machines: ['stair-climber'] },
  { id: 'la-matrix', label: 'LA Fitness — Matrix', gym: 'LA Fitness', brandId: 'matrix', machines: ['elliptical', 'arc-trainer'] },
  { id: 'eq-life-fitness', label: 'Equinox — Life Fitness', gym: 'Equinox', brandId: 'life-fitness', machines: [...TM, 'elliptical', 'rowing'] },
  { id: 'eq-precor', label: 'Equinox — Precor', gym: 'Equinox', brandId: 'precor', machines: ['elliptical', 'arc-trainer'] },
  { id: 'ymca-life-fitness', label: 'YMCA — Life Fitness', gym: 'YMCA', brandId: 'life-fitness', machines: [...TM, 'stair-climber', 'stationary-bike'] },
  { id: 'generic', label: 'Other gym — Generic', gym: 'Other', brandId: 'stairmaster', machines: [...TM, 'stair-climber', 'elliptical', 'rowing', 'stationary-bike', 'arc-trainer'] },
]

export function presetsForMachine(machineId: MachineId): GymEquipmentPreset[] {
  return GYM_EQUIPMENT_PRESETS.filter((p) =>
    p.machines.includes(machineId) ||
    (isTreadmillActivity(machineId) && p.machines.some((m) => isTreadmillActivity(m))),
  )
}

export function defaultPresetForMachine(machineId: MachineId): string {
  const presets = presetsForMachine(machineId)
  return presets[0]?.id ?? 'generic'
}

export function getPreset(id: string): GymEquipmentPreset | undefined {
  return GYM_EQUIPMENT_PRESETS.find((p) => p.id === id)
}

export { STAIR_BRANDS, resolveStepsPerMin } from './brands'

export function brandNotes(brandId: string): string {
  return STAIR_BRANDS.find((b) => b.id === brandId)?.notes ?? ''
}
