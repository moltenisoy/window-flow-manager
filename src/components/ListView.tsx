import { ProcessInfo } from '@/lib/types'
import { ProcessCard } from './ProcessCard'

interface ListViewProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  onKill: (id: string) => void
}

export function ListView({ processes, selectedIndex, onSelect, onKill }: ListViewProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {processes.map((process, index) => (
        <ProcessCard
          key={process.id}
          process={process}
          selected={index === selectedIndex}
          onClick={() => onSelect(index)}
          onKill={() => onKill(process.id)}
        />
      ))}
    </div>
  )
}
