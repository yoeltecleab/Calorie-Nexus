import type { FormulaStep } from '../types'

interface FormulaPanelProps {
  formulas: FormulaStep[]
  expanded?: boolean
}

export function FormulaPanel({ formulas, expanded = false }: FormulaPanelProps) {
  return (
    <details className="formula-panel" open={expanded}>
      <summary className="formula-panel__toggle">
        Scientific calculation breakdown
      </summary>
      <ol className="formula-panel__list">
        {formulas.map((step, i) => (
          <li key={i} className="formula-panel__step">
            <span className="formula-panel__label">{step.label}</span>
            <code className="formula-panel__expr">{step.expression}</code>
            {step.result && <span className="formula-panel__result">= {step.result}</span>}
            {step.source && <span className="formula-panel__source">{step.source}</span>}
          </li>
        ))}
      </ol>
    </details>
  )
}
