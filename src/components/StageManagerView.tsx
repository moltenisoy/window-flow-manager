import { motion, AnimatePresence } from 'framer-motion'
import { ProcessInfo, ThumbnailSize } from '@/lib/types'
import { WindowThumbnail } from './WindowThumbnail'

interface StageManagerViewProps {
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

const sizeMap = {
  small: 140,
  medium: 180,
  large: 220,
  xlarge: 260
}

export function StageManagerView({ 
  processes, 
  selectedIndex, 
  onSelect, 
  onKill,
  onMouseDown,
  onMouseUp,
  thumbnailSize,
  showMemory = false,
  uniformAspectRatio = true
}: StageManagerViewProps) {
  const featuredProcess = processes[selectedIndex]
  const otherProcesses = processes.filter((_, idx) => idx !== selectedIndex)
  const sidebarWidth = sizeMap[thumbnailSize]

  return (
    <div className="flex gap-6 h-full p-6">
      <div 
        className="flex flex-col gap-3 overflow-y-auto pr-2"
        style={{ width: sidebarWidth }}
      >
        <AnimatePresence mode="popLayout">
          {otherProcesses.map((process) => {
            const actualIndex = processes.findIndex(p => p.id === process.id)
            return (
              <motion.div
                key={process.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                onMouseDown={(e) => onMouseDown(e, process, actualIndex)}
                onMouseUp={onMouseUp}
              >
                <WindowThumbnail
                  process={process}
                  isSelected={false}
                  onClick={() => onSelect(actualIndex)}
                  onKill={() => onKill(process.id)}
                  compact
                  showMemory={showMemory}
                  uniformAspectRatio={uniformAspectRatio}
                />
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      <motion.div
        className="flex-1"
        layout
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={featuredProcess.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full"
            onMouseDown={(e) => onMouseDown(e, featuredProcess, selectedIndex)}
            onMouseUp={onMouseUp}
          >
            <div className="h-full flex flex-col gap-4">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-1">{featuredProcess.title}</h2>
                <p className="text-sm text-muted-foreground">{featuredProcess.url}</p>
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                <div className="w-full h-full max-w-4xl">
                  <WindowThumbnail
                    process={featuredProcess}
                    isSelected={true}
                    onClick={() => onSelect(selectedIndex)}
                    onKill={() => onKill(featuredProcess.id)}
                    featured
                  />
                </div>
              </div>

              <div className="flex justify-center gap-6 text-sm font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Memory:</span>
                  <span className="text-accent font-semibold">{featuredProcess.memoryUsage.toFixed(1)} MB</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="text-foreground font-semibold">{featuredProcess.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Status:</span>
                  <span className={`font-semibold ${featuredProcess.isActive ? 'text-accent' : 'text-muted-foreground'}`}>
                    {featuredProcess.isActive ? 'Active' : 'Background'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
