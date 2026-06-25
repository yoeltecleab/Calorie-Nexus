import { calculateBurn } from '../lib/calories'
import { getActivityMeta } from '../lib/machines'
import type { BurnResult, MachineId, MachineSession, UserProfile } from '../types'
import { FormulaPanel } from './FormulaPanel'
import { GymEquipmentSelect } from './GymEquipmentSelect'
import { ImpactBadge } from './ImpactBadge'
import { MuscleHeatPanel } from './MuscleHeatPanel'
import { RangeInput } from './RangeInput'

interface SessionCardProps {
  session: MachineSession
  profile: UserProfile
  result: BurnResult
  maxCalories: number
  onUpdate: (id: string, patch: Partial<MachineSession>) => void
  onRemove: (id: string) => void
  onMoveLeft?: () => void
  onMoveRight?: () => void
  orderIndex?: number
  orderTotal?: number
}

export function SessionCard({
  session,
  result,
  maxCalories,
  onUpdate,
  onRemove,
  onMoveLeft,
  onMoveRight,
  orderIndex,
  orderTotal,
}: SessionCardProps) {
  const meta = getActivityMeta(session.machineId)
  if (!meta) return null

  const barWidth = maxCalories > 0 ? (result.totalWithEpoc / maxCalories) * 100 : 0

  return (
    <article className="session-card">
      <div className="session-card__top">
        <div>
          {orderTotal != null && orderTotal > 1 && (
            <span className="session-card__order">
              {orderIndex} of {orderTotal}
            </span>
          )}
          <h3 className="session-card__name">{meta.name}</h3>
          <p className="session-card__subtitle">{meta.subtitle}</p>
        </div>
        <div className="session-card__actions">
          {(onMoveLeft || onMoveRight) && (
            <div className="session-card__reorder">
              <button
                type="button"
                className="session-card__move"
                onClick={onMoveLeft}
                disabled={!onMoveLeft}
                aria-label={`Move ${meta.name} left`}
              >
                ←
              </button>
              <button
                type="button"
                className="session-card__move"
                onClick={onMoveRight}
                disabled={!onMoveRight}
                aria-label={`Move ${meta.name} right`}
              >
                →
              </button>
            </div>
          )}
          <button
            type="button"
            className="session-card__remove"
            onClick={() => onRemove(session.id)}
            aria-label={`Remove ${meta.name}`}
          >
            ✕
          </button>
        </div>
      </div>

      <div className="session-card__metrics">
        <div className="metric metric--primary">
          <span className="metric__label">Total burn</span>
          <div className="metric__epoc-row">
            <span className="metric__value">{result.calories}</span>
            {result.epoc > 0 && <span className="metric__epoc">+{result.epoc}</span>}
          </div>
          <span className="metric__unit">{result.totalWithEpoc} kcal incl. afterburn</span>
        </div>
        <div className="metric metric--compact">
          <span className="metric__label">Rate</span>
          <span className="metric__value metric__value--sm">{result.caloriesPerMin}</span>
        </div>
        <div className="metric metric--compact">
          <span className="metric__label">MET</span>
          <span className="metric__value metric__value--sm">{result.met}</span>
        </div>
      </div>

      <ImpactBadge score={result.impactScore} level={result.impactLevel} label={result.impactLabel} />

      <div className="burn-bar">
        <div className="burn-bar__track">
          <div className="burn-bar__fill" style={{ width: `${barWidth}%` }} />
        </div>
      </div>

      {!meta.isExtra && meta.supportsBrand && (
        <GymEquipmentSelect
          session={session}
          machineId={session.machineId as MachineId}
          onUpdate={(patch) => onUpdate(session.id, patch)}
        />
      )}

      <div className="session-card__inputs">
        {meta.inputs.map((input) => (
          <RangeInput
            key={input.key}
            input={input}
            value={session.values[input.key]}
            onChange={(v) =>
              onUpdate(session.id, { values: { ...session.values, [input.key]: v } })
            }
          />
        ))}
      </div>

      <MuscleHeatPanel
        activityId={session.machineId}
        values={session.values}
        met={result.met}
      />

      <FormulaPanel formulas={result.formulas} />
    </article>
  )
}

export function getSessionResult(session: MachineSession, profile: UserProfile): BurnResult {
  return calculateBurn(session.machineId, session.values, profile, session)
}
