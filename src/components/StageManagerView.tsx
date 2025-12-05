import { motion, AnimatePresence } from 'framer-motion'
import { ProcessInfo } from '@/lib/types'
import { ProcessCard } from './ProcessCard'

interface StageManagerViewProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  onKill: (id: string) => void
}

export function StageManagerView({ processes, selectedIndex, onSelect, onKill }: StageManagerViewProps) {
  const featuredProcess = processes[selectedIndex]
  const otherProcesses = processes.filter((_, idx) => idx !== selectedIndex)

  return (
    <div className="flex gap-6 h-[calc(100vh-240px)] min-h-[500px]">
      <div className="flex flex-col gap-3 w-48 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {otherProcesses.map((process, idx) => {
            const actualIndex = processes.findIndex(p => p.id === process.id)
            return (
              <motion.div
                key={process.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                <div className="scale-90 origin-left">
                  <ProcessCard
                    process={process}
                    onClick={() => onSelect(actualIndex)}
                    onKill={() => onKill(process.id)}
                  />
                </div>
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
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full"
          >
            <div className="h-full flex items-center justify-center p-8">
              <div className="w-full max-w-2xl">
                <div className="mb-4 text-center">
                  <h2 className="text-2xl font-bold mb-2">{featuredProcess.title}</h2>
                  <p className="text-muted-foreground">{featuredProcess.url}</p>
                </div>
                
                <div className="glass-effect rounded-2xl p-8 aspect-video flex items-center justify-center border-2 border-accent/30">
                  <div className="text-center">
                    <div className="text-9xl mb-4">{featuredProcess.favicon}</div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-4 text-sm font-mono">
                        <span className="text-muted-foreground">Memory:</span>
                        <span className="text-accent font-semibold">{featuredProcess.memoryUsage.toFixed(1)} MB</span>
                      </div>
                      <div className="flex items-center justify-center gap-4 text-sm font-mono">
                        <span className="text-muted-foreground">Type:</span>
                        <span className="text-foreground font-semibold">{featuredProcess.type}</span>
                      </div>
                      <div className="flex items-center justify-center gap-4 text-sm font-mono">
                        <span className="text-muted-foreground">Status:</span>
                        <span className={`font-semibold ${featuredProcess.isActive ? 'text-accent' : 'text-muted-foreground'}`}>
                          {featuredProcess.isActive ? 'Active' : 'Background'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
