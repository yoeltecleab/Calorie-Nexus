import type { MachineInput } from '../types'

interface RangeInputProps {
  input: MachineInput
  value: number
  onChange: (value: number) => void
}

export function RangeInput({ input, value, onChange }: RangeInputProps) {
  function clamp(n: number) {
    return Math.min(input.max, Math.max(input.min, n))
  }

  function handleTextChange(raw: string) {
    const n = parseFloat(raw)
    if (!Number.isNaN(n)) onChange(clamp(n))
  }

  const pct = ((value - input.min) / (input.max - input.min)) * 100

  return (
    <div className="range-input">
      <div className="range-input__head">
        <span className="range-input__label">{input.label}</span>
        <div className="range-input__value-wrap">
          <input
            type="number"
            className="range-input__number"
            min={input.min}
            max={input.max}
            step={input.step}
            value={value}
            onChange={(e) => handleTextChange(e.target.value)}
          />
          <span className="range-input__unit">{input.unit}</span>
        </div>
      </div>
      <div className="range-input__track-wrap">
        <div className="range-input__track">
          <div className="range-input__fill" style={{ width: `${pct}%` }} />
        </div>
        <input
          className="range-input__slider"
          type="range"
          min={input.min}
          max={input.max}
          step={input.step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
      {input.hint && <span className="field__hint">{input.hint}</span>}
    </div>
  )
}
