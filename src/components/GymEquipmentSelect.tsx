import { brandNotes, getPreset, presetsForMachine } from '../lib/gymPresets'
import type { MachineId, MachineSession } from '../types'

interface GymEquipmentSelectProps {
  session: MachineSession
  machineId: MachineId
  onUpdate: (patch: Partial<MachineSession>) => void
}

export function GymEquipmentSelect({ session, machineId, onUpdate }: GymEquipmentSelectProps) {
  const presets = presetsForMachine(machineId)
  const current = session.equipmentPresetId ?? presets[0]?.id

  return (
    <label className="field field--compact gym-select">
      <span className="field__label">Gym & equipment</span>
      <select
        className="field__select"
        value={current}
        onChange={(e) => {
          const preset = getPreset(e.target.value)
          onUpdate({
            equipmentPresetId: e.target.value,
            brandId: preset?.brandId,
          })
        }}
      >
        {presets.map((p) => (
          <option key={p.id} value={p.id}>{p.label}</option>
        ))}
      </select>
      {machineId === 'stair-climber' && session.brandId && (
        <span className="field__hint">{brandNotes(session.brandId)}</span>
      )}
    </label>
  )
}
