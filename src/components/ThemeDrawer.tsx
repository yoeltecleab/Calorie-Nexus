import { useEffect, useState } from 'react'
import { getTheme, themeTiers, themes } from '../lib/themes'
import type { ThemeId } from '../types'

interface ThemeDrawerProps {
  current: ThemeId
  onChange: (id: ThemeId) => void
}

export function ThemeDrawer({ current, onChange }: ThemeDrawerProps) {
  const [open, setOpen] = useState(false)
  const active = getTheme(current)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  return (
    <>
      <button
        type="button"
        className="theme-trigger"
        onClick={() => setOpen(true)}
        aria-label="Choose theme"
      >
        <span className="theme-trigger__swatch" style={{ background: active.preview }} />
        <span className="theme-trigger__label">{active.label}</span>
      </button>

      {open && (
        <div className="theme-drawer-overlay" onClick={() => setOpen(false)} role="presentation">
          <aside
            className="theme-drawer panel holo-panel-strong"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Visual themes"
          >
            <header className="theme-drawer__header">
              <div>
                <p className="theme-drawer__eyebrow">Visual mode</p>
                <h2 className="theme-drawer__title">Themes</h2>
              </div>
              <button type="button" className="modal__close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            </header>

            {themeTiers.map(({ tier, label }) => (
              <section key={tier} className="theme-tier">
                <h3 className="theme-tier__label">{label}</h3>
                <div className="theme-tier__grid">
                  {themes.filter((t) => t.tier === tier).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`theme-card ${current === t.id ? 'theme-card--active' : ''}`}
                      onClick={() => {
                        onChange(t.id)
                        setOpen(false)
                      }}
                    >
                      <span className="theme-card__swatch" style={{ background: t.preview }} />
                      <span className="theme-card__name">{t.label}</span>
                      <span className="theme-card__desc">{t.description}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </aside>
        </div>
      )}
    </>
  )
}
