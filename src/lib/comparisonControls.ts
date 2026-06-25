import { getActivityMeta } from './machines'
import type { BurnResult, MachineSession } from '../types'

export type ComparisonSort =
  | 'manual'
  | 'calories-desc'
  | 'calories-asc'
  | 'met-desc'
  | 'name-asc'
  | 'impact-desc'

export type ComparisonFilter = 'all' | 'machines' | 'extras'

export interface SessionWithResult {
  session: MachineSession
  result: BurnResult
}

export function sortSessions(
  items: SessionWithResult[],
  sort: ComparisonSort,
): SessionWithResult[] {
  if (sort === 'manual') return items

  const sorted = [...items]
  switch (sort) {
    case 'calories-desc':
      return sorted.sort((a, b) => b.result.totalWithEpoc - a.result.totalWithEpoc)
    case 'calories-asc':
      return sorted.sort((a, b) => a.result.totalWithEpoc - b.result.totalWithEpoc)
    case 'met-desc':
      return sorted.sort((a, b) => b.result.met - a.result.met)
    case 'name-asc':
      return sorted.sort((a, b) => {
        const na = getActivityMeta(a.session.machineId)?.name ?? ''
        const nb = getActivityMeta(b.session.machineId)?.name ?? ''
        return na.localeCompare(nb)
      })
    case 'impact-desc':
      return sorted.sort((a, b) => b.result.impactScore - a.result.impactScore)
    default:
      return items
  }
}

export function filterSessions(
  items: SessionWithResult[],
  filter: ComparisonFilter,
  query: string,
): SessionWithResult[] {
  const q = query.trim().toLowerCase()
  return items.filter(({ session }) => {
    const meta = getActivityMeta(session.machineId)
    if (!meta) return false
    if (filter === 'machines' && meta.isExtra) return false
    if (filter === 'extras' && !meta.isExtra) return false
    if (!q) return true
    return (
      meta.name.toLowerCase().includes(q) ||
      meta.subtitle.toLowerCase().includes(q) ||
      meta.category.toLowerCase().includes(q)
    )
  })
}

export type SavedSort = 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc' | 'count-desc'

export function sortSaved<T extends { name: string; savedAt: string; sessions: unknown[] }>(
  items: T[],
  sort: SavedSort,
): T[] {
  const sorted = [...items]
  switch (sort) {
    case 'date-desc':
      return sorted.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    case 'date-asc':
      return sorted.sort((a, b) => a.savedAt.localeCompare(b.savedAt))
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name))
    case 'count-desc':
      return sorted.sort((a, b) => b.sessions.length - a.sessions.length)
    default:
      return items
  }
}
