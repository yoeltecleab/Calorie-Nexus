import { useCallback, useEffect, useState } from 'react'
import { ComparisonPanel } from './components/ComparisonPanel'
import { ExtrasModal } from './components/ExtrasModal'
import { Header } from './components/Header'
import { InstallPrompt } from './components/InstallPrompt'
import { MachinePicker } from './components/MachinePicker'
import { UserProfilePanel } from './components/UserProfilePanel'
import { defaultValues, getActivityMeta } from './lib/machines'
import { defaultPresetForMachine, getPreset } from './lib/gymPresets'
import { applyTheme, loadSavedTheme } from './lib/themes'
import { normalizeTreadmillId } from './lib/treadmill'
import type { ActivityId, ExtraActivityId, MachineId, MachineSession, ThemeId, UserProfile } from './types'

function createSession(machineId: ActivityId, isExtra = false): MachineSession {
  const meta = getActivityMeta(machineId)
  const presetId = !isExtra ? defaultPresetForMachine(machineId as MachineId) : undefined
  const preset = presetId ? getPreset(presetId) : undefined
  return {
    id: crypto.randomUUID(),
    machineId,
    values: meta ? defaultValues(meta.inputs) : {},
    equipmentPresetId: presetId,
    brandId: preset?.brandId,
    isExtra,
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(() => loadSavedTheme())
  const [profile, setProfile] = useState<UserProfile>({
    weight: 170,
    weightUnit: 'lbs',
    durationMin: 30,
  })
  const [sessions, setSessions] = useState<MachineSession[]>([])
  const [extrasOpen, setExtrasOpen] = useState(false)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const addMachine = useCallback((machineId: MachineId) => {
    setSessions((prev) => [...prev, createSession(machineId)])
  }, [])

  const addExtra = useCallback((id: ExtraActivityId) => {
    setSessions((prev) => [...prev, createSession(id, true)])
  }, [])

  const updateSession = useCallback((id: string, patch: Partial<MachineSession>) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch, values: patch.values ?? s.values } : s)),
    )
  }, [])

  const removeSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const clearSessions = useCallback(() => setSessions([]), [])

  const loadComparison = useCallback((p: UserProfile, list: MachineSession[]) => {
    setProfile(p)
    setSessions(
      list.map((s) => ({
        ...s,
        id: crypto.randomUUID(),
        machineId: normalizeTreadmillId(s.machineId),
      })),
    )
  }, [])

  const reorderSession = useCallback((id: string, direction: 'left' | 'right') => {
    setSessions((prev) => {
      const index = prev.findIndex((s) => s.id === id)
      if (index === -1) return prev
      const target = direction === 'left' ? index - 1 : index + 1
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }, [])

  return (
    <div className="app">
      <div className="scanlines" aria-hidden />
      <div className="app__grid-bg" aria-hidden />
      <div className="app__glow app__glow--left" aria-hidden />
      <div className="app__glow app__glow--right" aria-hidden />

      <div className="app__content">
        <Header sessionCount={sessions.length} theme={theme} onThemeChange={setTheme} />
        <InstallPrompt />
        <UserProfilePanel profile={profile} onChange={setProfile} />
        <MachinePicker onSelect={addMachine} onOpenExtras={() => setExtrasOpen(true)} />
        <ComparisonPanel
          sessions={sessions}
          profile={profile}
          onUpdate={updateSession}
          onRemove={removeSession}
          onClear={clearSessions}
          onLoad={loadComparison}
          onReorder={reorderSession}
        />
      </div>

      <ExtrasModal open={extrasOpen} onClose={() => setExtrasOpen(false)} onSelect={addExtra} />
    </div>
  )
}
