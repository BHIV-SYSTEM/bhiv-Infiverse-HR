import { useState, useEffect } from 'react'
import { checkApiHealth } from '../services/api'

interface ApiStatusProps {
  showDetails?: boolean
}

export default function ApiStatus({ showDetails = false }: ApiStatusProps) {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking')
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  useEffect(() => {
    checkStatus()
    // Check every 30 seconds
    const interval = setInterval(checkStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const checkStatus = async () => {
    setStatus('checking')
    const result = await checkApiHealth()
    setStatus(result.healthy ? 'online' : 'offline')
    setLastChecked(new Date())
  }

  const statusConfig = {
    checking: {
      color: 'bg-amber-500',
      text: 'Checking…',
    },
    online: {
      color: 'bg-emerald-500',
      text: 'API Online',
    },
    offline: {
      color: 'bg-red-500',
      text: 'API Offline',
    },
  }

  const config = statusConfig[status]

  return (
    <div className="flex items-center gap-2 rounded-lg border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--muted)/0.5)] px-2.5 py-1.5">
      <span className={`h-2 w-2 shrink-0 rounded-full ${config.color} ${status === 'checking' ? 'animate-pulse' : ''}`} />
      <span className="text-[11px] font-semibold text-[hsl(var(--muted-foreground))]">{config.text}</span>
      {showDetails && lastChecked && (
        <span className="text-[10px] text-[hsl(var(--muted-foreground)/0.8)]">
          (Last: {lastChecked.toLocaleTimeString()})
        </span>
      )}
    </div>
  )
}
