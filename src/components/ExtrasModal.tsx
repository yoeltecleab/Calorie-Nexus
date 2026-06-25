import { useMemo, useState } from 'react'
import { EXTRA_CATEGORIES, searchExtras } from '../lib/extras'
import type { ExtraActivityId } from '../types'

interface ExtrasModalProps {
  open: boolean
  onClose: () => void
  onSelect: (id: ExtraActivityId) => void
}

export function ExtrasModal({ open, onClose, onSelect }: ExtrasModalProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('all')

  const filtered = useMemo(() => {
    let list = searchExtras(query)
    if (category !== 'all') list = list.filter((e) => e.category === category)
    return list
  }, [query, category])

  if (!open) return null

  return (
    <div className="modal-overlay modal-overlay--center" onClick={onClose} role="presentation">
      <div className="modal modal--center holo-panel-strong" onClick={(e) => e.stopPropagation()} role="dialog" aria-labelledby="extras-title">
        <header className="modal__header">
          <div>
            <p className="modal__eyebrow">Beyond the gym</p>
            <h2 id="extras-title" className="modal__title">Add activity</h2>
          </div>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <input
          className="field__search"
          type="search"
          placeholder="Search activities…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="extras-filters">
          <button
            type="button"
            className={`chip ${category === 'all' ? 'chip--active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All
          </button>
          {EXTRA_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${category === cat ? 'chip--active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <ul className="extras-list">
          {filtered.map((extra) => (
            <li key={extra.id}>
              <button
                type="button"
                className="extras-list__item"
                onClick={() => {
                  onSelect(extra.id)
                  onClose()
                  setQuery('')
                }}
              >
                <span className="extras-list__name">{extra.name}</span>
                <span className="extras-list__desc">{extra.tagline}</span>
                <span className="extras-list__meta">{extra.met} MET base · {extra.category}</span>
              </button>
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <p className="modal__empty">No activities match your search.</p>
        )}
      </div>
    </div>
  )
}
