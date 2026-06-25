import { getBodyPaths } from '../lib/muscleMap/bodyPaths'
import { cosmeticFill, HEAT_GRADIENT_CSS, workoutHeatColor } from '../lib/muscleMap/heatmapColor'
import { activationForSlug, isCosmeticSlug } from '../lib/muscleMap/slugMapping'
import type { BodyPartPaths } from '../lib/muscleMap/types'
import { MALE_VIEW_BOX } from '../lib/muscleMap/viewBoxes'
import type { MuscleId } from '../lib/muscles'

interface MuscleHeatMapProps {
  activations: Record<MuscleId, number>
  topMuscles: { label: string; value: number }[]
  intensityNote: string
}

function resolveFill(slug: string, activations: Record<MuscleId, number>): string {
  const cosmetic = cosmeticFill(slug)
  if (cosmetic) return cosmetic
  const pct = activationForSlug(slug, activations)
  return workoutHeatColor(pct)
}

function MusclePaths({
  part,
  activations,
  prefix,
}: {
  part: BodyPartPaths
  activations: Record<MuscleId, number>
  prefix: string
}) {
  const fill = resolveFill(part.slug, activations)
  const stroke = isCosmeticSlug(part.slug) ? 'none' : 'var(--heat-stroke)'
  const paths = [
    ...part.common.map((d, i) => ({ d, key: `${prefix}-${part.slug}-c${i}` })),
    ...part.left.map((d, i) => ({ d, key: `${prefix}-${part.slug}-l${i}` })),
    ...part.right.map((d, i) => ({ d, key: `${prefix}-${part.slug}-r${i}` })),
  ]

  return paths.map(({ d, key }) => (
    <path key={key} d={d} fill={fill} stroke={stroke} className="heat-body__muscle" />
  ))
}

function BodyHeatView({
  title,
  side,
  activations,
}: {
  title: string
  side: 'front' | 'back'
  activations: Record<MuscleId, number>
}) {
  const parts = getBodyPaths(side)

  return (
    <div className="heat-body">
      <p className="heat-body__label">{title}</p>
      <svg
        viewBox={MALE_VIEW_BOX[side]}
        className="heat-body__svg"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        {parts.map((part) => (
          <MusclePaths key={part.slug} part={part} activations={activations} prefix={side} />
        ))}
      </svg>
    </div>
  )
}

export function MuscleHeatMap({ activations, topMuscles, intensityNote }: MuscleHeatMapProps) {
  return (
    <div className="muscle-heat">
      <p className="muscle-heat__note">{intensityNote}</p>

      <div className="muscle-heat__stage">
        <BodyHeatView title="Front" side="front" activations={activations} />
        <BodyHeatView title="Back" side="back" activations={activations} />
      </div>

      <div className="muscle-heat__legend">
        <span>Rest</span>
        <div className="muscle-heat__gradient" style={{ background: HEAT_GRADIENT_CSS }} />
        <span>Max</span>
      </div>

      <ul className="muscle-heat__top">
        {topMuscles.map((m) => (
          <li key={m.label}>
            <span>{m.label}</span>
            <span className="muscle-heat__pct" style={{ color: workoutHeatColor(m.value) }}>
              {m.value}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
