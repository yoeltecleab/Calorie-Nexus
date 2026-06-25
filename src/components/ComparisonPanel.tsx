import { useMemo, useState } from 'react'
import {
  filterSessions,
  sortSaved,
  sortSessions,
  type ComparisonFilter,
  type ComparisonSort,
  type SavedSort,
} from '../lib/comparisonControls'
import { deleteSavedComparison, loadSavedComparisons, saveComparison } from '../lib/savedComparisons'
import { normalizeTreadmillId } from '../lib/treadmill'
import type { MachineSession, SavedComparison, UserProfile } from '../types'
import { getSessionResult, SessionCard } from './SessionCard'

interface ComparisonPanelProps {
  sessions: MachineSession[]
  profile: UserProfile
  onUpdate: (id: string, patch: Partial<MachineSession>) => void
  onRemove: (id: string) => void
  onClear: () => void
  onLoad: (profile: UserProfile, sessions: MachineSession[]) => void
  onReorder: (id: string, direction: 'left' | 'right') => void
}

export function ComparisonPanel({
  sessions,
  profile,
  onUpdate,
  onRemove,
  onClear,
  onLoad,
  onReorder,
}: ComparisonPanelProps) {
  const [saved, setSaved] = useState<SavedComparison[]>(() => loadSavedComparisons())
  const [saveName, setSaveName] = useState('')
  const [showSave, setShowSave] = useState(false)
  const [sort, setSort] = useState<ComparisonSort>('manual')
  const [filter, setFilter] = useState<ComparisonFilter>('all')
  const [search, setSearch] = useState('')
  const [savedSort, setSavedSort] = useState<SavedSort>('date-desc')
  const [savedSearch, setSavedSearch] = useState('')

  const results = useMemo(
    () => sessions.map((s) => ({ session: s, result: getSessionResult(s, profile) })),
    [sessions, profile],
  )

  const displayed = useMemo(
    () => sortSessions(filterSessions(results, filter, search), sort),
    [results, filter, search, sort],
  )

  const maxCalories = Math.max(...results.map((r) => r.result.totalWithEpoc), 1)

  const sortedSaved = useMemo(() => {
    const q = savedSearch.trim().toLowerCase()
    const filtered = q
      ? saved.filter((item) => item.name.toLowerCase().includes(q))
      : saved
    return sortSaved(filtered, savedSort)
  }, [saved, savedSearch, savedSort])

  function handleSave() {
    const name = saveName.trim() || `Comparison ${new Date().toLocaleDateString()}`
    const item = saveComparison(name, profile, sessions)
    setSaved((prev) => [...prev, item])
    setSaveName('')
    setShowSave(false)
  }

  function handleDeleteSaved(id: string) {
    deleteSavedComparison(id)
    setSaved((prev) => prev.filter((s) => s.id !== id))
  }

  function handleLoadSaved(item: SavedComparison) {
    const migrated = item.sessions.map((s) => ({
      ...s,
      machineId: normalizeTreadmillId(s.machineId),
    }))
    onLoad(item.profile, migrated)
  }

  const savedList = (standalone = false) =>
    saved.length > 0 ? (
      <div className={`saved-list${standalone ? ' saved-list--standalone' : ''}`}>
        <div className="saved-list__header">
          <h3 className="saved-list__title">Saved comparisons</h3>
          <div className="comparison-toolbar comparison-toolbar--compact">
            <input
              className="field__search comparison-toolbar__search"
              type="search"
              placeholder="Search saved…"
              value={savedSearch}
              onChange={(e) => setSavedSearch(e.target.value)}
              aria-label="Search saved comparisons"
            />
            <select
              className="field__select comparison-toolbar__select"
              value={savedSort}
              onChange={(e) => setSavedSort(e.target.value as SavedSort)}
              aria-label="Sort saved comparisons"
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
              <option value="count-desc">Most workouts</option>
            </select>
          </div>
        </div>
        {sortedSaved.map((item) => (
          <div key={item.id} className="saved-list__row">
            <button type="button" className="saved-list__load" onClick={() => handleLoadSaved(item)}>
              <span>{item.name}</span>
              <span className="saved-list__meta">
                {item.sessions.length} workouts · {new Date(item.savedAt).toLocaleDateString()}
              </span>
            </button>
            <button
              type="button"
              className="saved-list__delete"
              onClick={() => handleDeleteSaved(item.id)}
              aria-label="Delete"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    ) : null

  if (sessions.length === 0) {
    return (
      <section className="panel comparison-panel comparison-panel--empty">
        <div className="empty-state">
          <h2 className="empty-state__title">No workouts to compare</h2>
          <p className="empty-state__text">Add machines or activities above to compare calorie burn side by side.</p>
        </div>
        {savedList(true)}
      </section>
    )
  }

  return (
    <section className="panel comparison-panel">
      <div className="panel__header">
        <h2 className="panel__title">Comparison</h2>
        <div className="panel__actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowSave((v) => !v)}>
            Save
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>

      <div className="comparison-toolbar">
        <input
          className="field__search comparison-toolbar__search"
          type="search"
          placeholder="Filter workouts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Filter comparison workouts"
        />
        <select
          className="field__select comparison-toolbar__select"
          value={filter}
          onChange={(e) => setFilter(e.target.value as ComparisonFilter)}
          aria-label="Filter by type"
        >
          <option value="all">All types</option>
          <option value="machines">Machines only</option>
          <option value="extras">Activities only</option>
        </select>
        <select
          className="field__select comparison-toolbar__select"
          value={sort}
          onChange={(e) => setSort(e.target.value as ComparisonSort)}
          aria-label="Sort comparison"
        >
          <option value="manual">Custom order</option>
          <option value="calories-desc">Calories ↓</option>
          <option value="calories-asc">Calories ↑</option>
          <option value="met-desc">MET ↓</option>
          <option value="name-asc">Name A–Z</option>
          <option value="impact-desc">Impact ↓</option>
        </select>
        <span className="comparison-toolbar__count">
          {displayed.length}/{sessions.length}
        </span>
      </div>

      {showSave && (
        <div className="save-bar">
          <input
            className="field__search"
            type="text"
            placeholder="Name this comparison…"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
          />
          <button type="button" className="btn btn--primary btn--sm" onClick={handleSave}>
            Save comparison
          </button>
        </div>
      )}

      <div className="session-grid">
        {displayed.map(({ session, result }) => {
          const index = sessions.findIndex((s) => s.id === session.id)
          return (
            <SessionCard
              key={session.id}
              session={session}
              profile={profile}
              result={result}
              maxCalories={maxCalories}
              onUpdate={onUpdate}
              onRemove={onRemove}
              onMoveLeft={index > 0 ? () => onReorder(session.id, 'left') : undefined}
              onMoveRight={index < sessions.length - 1 ? () => onReorder(session.id, 'right') : undefined}
              orderIndex={index + 1}
              orderTotal={sessions.length}
            />
          )
        })}
      </div>

      {displayed.length === 0 && (
        <p className="comparison-empty-filter">No workouts match your filter.</p>
      )}

      {savedList()}
    </section>
  )
}
