import { MACHINES } from '../lib/machines'
import type { MachineId } from '../types'

interface MachinePickerProps {
  onSelect: (machineId: MachineId) => void
  onOpenExtras: () => void
}

export function MachinePicker({ onSelect, onOpenExtras }: MachinePickerProps) {
  return (
    <section className="panel picker-panel">
      <div className="panel__header">
        <h2 className="panel__title">Gym machines</h2>
      </div>

      <div className="machine-grid">
        {MACHINES.map((machine) => (
          <button
            key={machine.id}
            type="button"
            className="machine-tile"
            onClick={() => onSelect(machine.id)}
          >
            <span className="machine-tile__name">{machine.name}</span>
            <span className="machine-tile__tagline">{machine.tagline}</span>
          </button>
        ))}

        <button type="button" className="machine-tile machine-tile--extras" onClick={onOpenExtras}>
          <span className="machine-tile__name">+ Activities</span>
          <span className="machine-tile__tagline">Outdoor, sports & more</span>
        </button>
      </div>
    </section>
  )
}
