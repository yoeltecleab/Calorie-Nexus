import { RangeInput } from './RangeInput'
import type { UserProfile } from '../types'

interface UserProfilePanelProps {
  profile: UserProfile
  onChange: (profile: UserProfile) => void
}

const durationInput = {
  key: 'durationMin',
  label: 'Workout duration',
  unit: 'min',
  type: 'slider' as const,
  min: 5,
  max: 120,
  step: 5,
  default: 30,
}

export function UserProfilePanel({ profile, onChange }: UserProfilePanelProps) {
  return (
    <section className="panel profile-panel">
      <div className="panel__header">
        <h2 className="panel__title">Your profile</h2>
        <span className="panel__tag">INPUT</span>
      </div>

      <div className="profile-grid">
        <label className="field">
          <span className="field__label">Body weight</span>
          <div className="field__row">
            <input
              className="field__input"
              type="number"
              inputMode="decimal"
              min={40}
              max={400}
              value={profile.weight}
              onChange={(e) =>
                onChange({ ...profile, weight: Number(e.target.value) || profile.weight })
              }
            />
            <div className="segmented">
              {(['lbs', 'kg'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  className={`segmented__btn ${profile.weightUnit === unit ? 'segmented__btn--active' : ''}`}
                  onClick={() => onChange({ ...profile, weightUnit: unit })}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
        </label>

        <div className="field">
          <RangeInput
            input={durationInput}
            value={profile.durationMin}
            onChange={(v) => onChange({ ...profile, durationMin: v })}
          />
        </div>
      </div>
    </section>
  )
}
