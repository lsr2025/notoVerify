import { useState, useEffect } from 'react'
import { WifiOff, RefreshCw } from 'lucide-react'

export function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  if (!offline) return null

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-amber-600 text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium">
      <WifiOff className="h-4 w-4 flex-shrink-0" />
      <span>You're offline — data is saved locally and will sync when reconnected.</span>
      <button
        onClick={() => window.location.reload()}
        className="ml-1 p-1 hover:bg-amber-700 rounded"
        title="Force sync"
      >
        <RefreshCw className="h-4 w-4" />
      </button>
    </div>
  )
}
