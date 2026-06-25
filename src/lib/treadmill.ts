import type { ActivityId, MachineId } from '../types'

export const TREADMILL_MACHINE_IDS = [
  'treadmill-incline-walk',
  'treadmill-jogging',
  'treadmill-running',
] as const satisfies readonly MachineId[]

export type TreadmillMachineId = (typeof TREADMILL_MACHINE_IDS)[number]

export function isTreadmillActivity(id: ActivityId | string): boolean {
  return id === 'treadmill' || (TREADMILL_MACHINE_IDS as readonly string[]).includes(id)
}

export function normalizeTreadmillId(id: ActivityId | string): ActivityId {
  if (id === 'treadmill') return 'treadmill-jogging'
  return id as ActivityId
}
