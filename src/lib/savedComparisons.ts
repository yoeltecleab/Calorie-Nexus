import type { MachineSession, SavedComparison, UserProfile } from '../types'

const STORAGE_KEY = 'calorie-nexus-saved-comparisons'

export function loadSavedComparisons(): SavedComparison[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedComparison[]) : []
  } catch {
    return []
  }
}

export function persistSavedComparisons(items: SavedComparison[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function saveComparison(
  name: string,
  profile: UserProfile,
  sessions: MachineSession[],
): SavedComparison {
  const item: SavedComparison = {
    id: crypto.randomUUID(),
    name,
    savedAt: new Date().toISOString(),
    profile,
    sessions,
  }
  const all = [...loadSavedComparisons(), item]
  persistSavedComparisons(all)
  return item
}

export function deleteSavedComparison(id: string) {
  persistSavedComparisons(loadSavedComparisons().filter((s) => s.id !== id))
}
