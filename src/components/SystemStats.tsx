import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

interface SystemStatsProps {
  totalProcesses: number
  activeProcesses: number
  totalMemory: string
  averageMemory: string
  uptime: number
}

export function SystemStats({ totalProcesses, activeProcesses, totalMemory, averageMemory, uptime }: SystemStatsProps) {
  const formatUptime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  return (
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
        <span className="text-muted-foreground">Memory:</span>
        <span className="text-foreground font-semibold">{totalMemory} MB</span>
      </div>
      
      <Separator orientation="vertical" className="h-4" />
      
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Uptime:</span>
        <span className="text-foreground font-semibold">{formatUptime(uptime)}</span>
      </div>
    </div>
  )
}
