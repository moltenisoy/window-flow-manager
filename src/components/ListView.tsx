import { ProcessInfo, ThumbnailSize } from '@/lib/types'
import { WindowThumbnail } from './WindowThumbnail'
import { ScrollArea } from '@/components/ui/scroll-area'

interface ListViewProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  onKill: (id: string) => void
  onMouseDown: (e: React.MouseEvent, process: ProcessInfo, index: number) => void
  onMouseUp: () => void
  thumbnailSize: ThumbnailSize
  showMemory?: boolean
  uniformAspectRatio?: boolean
}

const gridColsMap = {
  small: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  medium: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  large: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  xlarge: 'grid-cols-1 md:grid-cols-2'
}

export function ListView({ 
  processes, 
  selectedIndex, 
  onSelect, 
  onKill,
  onMouseDown,
  onMouseUp,
  thumbnailSize,
  showMemory = false,
  uniformAspectRatio = true
}: ListViewProps) {
  return (
    <ScrollArea className="h-full">
      <div className={`grid gap-4 p-6 ${gridColsMap[thumbnailSize]}`}>
        {processes.map((process, index) => (
          <div
            key={process.id}
            onMouseDown={(e) => onMouseDown(e, process, index)}
            onMouseUp={onMouseUp}
          >
            <WindowThumbnail
              process={process}
              isSelected={index === selectedIndex}
              onClick={() => onSelect(index)}
              onKill={() => onKill(process.id)}
              showMemory={showMemory}
              uniformAspectRatio={uniformAspectRatio}
            />
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
