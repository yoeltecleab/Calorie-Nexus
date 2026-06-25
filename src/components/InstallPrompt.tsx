import { useEffect, useState } from 'react'

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!deferred || dismissed) return null

  return (
    <div className="install-prompt">
      <p>Install Calorie Nexus for offline access</p>
      <div className="install-prompt__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={async () => {
            await deferred.prompt()
            setDeferred(null)
          }}
        >
          Install
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDismissed(true)}>
          Later
        </button>
      </div>
    </div>
  )
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }
}
