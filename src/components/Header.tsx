import type { ThemeId } from '../types'
import { ThemeDrawer } from './ThemeDrawer'

interface HeaderProps {
  sessionCount: number
  theme: ThemeId
  onThemeChange: (id: ThemeId) => void
}

export function Header({ sessionCount, theme, onThemeChange }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo" aria-hidden>
          <span className="header__logo-ring" />
          <span className="header__logo-core">◈</span>
        </div>
        <div>
          <p className="header__eyebrow">Calorie Nexus</p>
          <h1 className="header__title">Burn Lab</h1>
        </div>
      </div>
      <div className="header__actions">
        <ThemeDrawer current={theme} onChange={onThemeChange} />
        <span className="status-pill">
          <span className="status-dot" />
          {sessionCount} active
        </span>
      </div>
    </header>
  )
}
