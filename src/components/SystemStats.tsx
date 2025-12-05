import { ProcessInfo } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useEffect, useState } from 'react'

interface SystemStatsProps {
  processes: ProcessInfo[]
}

export function SystemStats({ processes }: SystemStatsProps) {
  const [uptime, setUptime] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setUptime(prev => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m ${secs}s`
  }

  const totalProcesses = processes.length
  const activeProcesses = processes.filter(p => p.isActive).length
  const totalMemory = processes.reduce((sum, p) => sum + p.memoryUsage, 0).toFixed(1)
  const averageMemory = (parseFloat(totalMemory) / totalProcesses).toFixed(1)

  return (
    <div className="fixed top-4 left-4 z-50 pointer-events-auto">
      <div className="glass-effect px-4 py-3 rounded-xl border border-border/50 shadow-lg">
        <div className="flex items-center gap-4 text-sm font-mono">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Processes:</span>
            <Badge variant="secondary" className="bg-primary/30 text-accent font-semibold">
              {totalProcesses}
            </Badge>
          </div>
          
          <Separator orientation="vertical" className="h-4" />
          
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Active:</span>
            <Badge variant="secondary" className="bg-accent/20 text-accent font-semibold">
              {activeProcesses}
            </Badge>
          </div>
          
          <Separator orientation="vertical" className="h-4" />
          
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Total Memory:</span>
            <span className="text-foreground font-semibold">{totalMemory} MB</span>
          </div>
          
          <Separator orientation="vertical" className="h-4" />
          
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Avg Memory:</span>
            <span className="text-foreground font-semibold">{averageMemory} MB</span>
          </div>
          
          <Separator orientation="vertical" className="h-4" />
          
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Uptime:</span>
            <span className="text-foreground font-semibold">{formatUptime(uptime)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
