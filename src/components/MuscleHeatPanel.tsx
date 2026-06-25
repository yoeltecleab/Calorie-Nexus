import { computeMuscleHeat } from '../lib/muscles'
import type { ActivityId } from '../types'
import { MuscleHeatMap } from './MuscleHeatMap'

interface MuscleHeatPanelProps {
  activityId: ActivityId
  values: Record<string, number>
  met: number
}

export function MuscleHeatPanel({ activityId, values, met }: MuscleHeatPanelProps) {
  const heat = computeMuscleHeat(activityId, values, met)

  return (
    <details className="formula-panel muscle-panel">
      <summary className="formula-panel__toggle">Muscle activation heat map</summary>
      <MuscleHeatMap
        activations={heat.activations}
        topMuscles={heat.topMuscles}
        intensityNote={heat.intensityNote}
      />
    </details>
  )
}
