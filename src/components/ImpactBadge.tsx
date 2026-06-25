import type { ImpactLevel } from '../types'

interface ImpactBadgeProps {
  score: number
  level: ImpactLevel
  label: string
}

export function ImpactBadge({ score, level, label }: ImpactBadgeProps) {
  return (
    <div className={`impact-badge impact-badge--${level}`}>
      <div className="impact-badge__meter">
        <div className="impact-badge__fill" style={{ width: `${score}%` }} />
      </div>
      <div className="impact-badge__info">
        <span className="impact-badge__label">Joint Impact</span>
        <span className="impact-badge__value">{label} · {score}/100</span>
      </div>
    </div>
  )
}
