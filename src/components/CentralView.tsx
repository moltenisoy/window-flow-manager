import { motion, AnimatePresence } from 'framer-motion'
import { ProcessInfo } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { X, ArrowsOut } from '@phosphor-icons/react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface CentralViewProps {
  process: ProcessInfo
  onKill: (id: string) => void
  blurStrength: number
}

export function CentralView({ process, onKill, blurStrength }: CentralViewProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  return (
    <div className="h-full flex items-center justify-center p-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={process.id}
          initial={{ opacity: 0, scale: 0.95, rotateY: -10 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          exit={{ opacity: 0, scale: 0.95, rotateY: 10 }}
          transition={{ 
            type: 'spring', 
            stiffness: 300, 
            damping: 30,
            rotateY: { type: 'spring', stiffness: 200, damping: 25 }
          }}
          className={cn(
            "w-full transition-all duration-500",
            isFullscreen ? "max-w-full h-full" : "max-w-4xl"
          )}
          style={{
            perspective: '1000px',
            transformStyle: 'preserve-3d'
          }}
        >
          <div 
            className="rounded-2xl overflow-hidden shadow-2xl border-2 border-accent/30"
            style={{
              backdropFilter: `blur(${blurStrength + 2}px)`,
              background: `oklch(0.18 0.05 250 / 0.8)`,
            }}
          >
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="text-5xl flex-shrink-0">{process.favicon}</div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-bold mb-1 truncate">{process.title}</h2>
                  <p className="text-sm text-muted-foreground truncate">{process.url}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="hover:bg-accent/10"
                >
                  <ArrowsOut size={20} />
                </Button>
                {process.id !== 'current-app' && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onKill(process.id)}
                    className="hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X size={20} />
                  </Button>
                )}
              </div>
            </div>

            <div 
              className={cn(
                "flex items-center justify-center transition-all",
                isFullscreen ? "h-[calc(100vh-200px)]" : "aspect-video"
              )}
              style={{
                background: `oklch(0.12 0.03 250 / 0.4)`
              }}
            >
              <motion.div
                className="text-center"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <div className="text-9xl mb-6">{process.favicon}</div>
                <div className="space-y-3 px-8">
                  <div className="flex items-center justify-center gap-6 text-base font-mono">
                    <span className="text-muted-foreground">Process ID:</span>
                    <span className="text-accent font-semibold">{process.id}</span>
                  </div>
                  <div className="flex items-center justify-center gap-6 text-base font-mono">
                    <span className="text-muted-foreground">Memory Usage:</span>
                    <span className="text-accent font-semibold">{process.memoryUsage.toFixed(2)} MB</span>
                  </div>
                  <div className="flex items-center justify-center gap-6 text-base font-mono">
                    <span className="text-muted-foreground">Type:</span>
                    <Badge 
                      variant="secondary" 
                      className={cn(
                        "text-sm font-mono",
                        process.type === 'system' && 'bg-destructive/20 text-destructive',
                        process.type === 'background' && 'bg-muted',
                        process.type === 'browser-tab' && 'bg-accent/20 text-accent'
                      )}
                    >
                      {process.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-center gap-6 text-base font-mono">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge 
                      variant="secondary" 
                      className={cn(
                        "text-sm font-mono",
                        process.isActive ? "bg-accent/30 text-accent" : "bg-muted"
                      )}
                    >
                      {process.isActive ? 'Active' : 'Background'}
                    </Badge>
                  </div>
                </div>
              </motion.div>
            </div>

            <div 
              className="p-4 border-t border-border/50 flex items-center justify-between"
              style={{
                backdropFilter: `blur(${blurStrength}px)`,
                background: `oklch(0.15 0.04 250 / 0.6)`,
              }}
            >
              <div className="text-xs text-muted-foreground font-mono">
                Last active: {new Date(process.timestamp).toLocaleTimeString()}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-mono">
                  PID: {process.id.slice(0, 8)}
                </Badge>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
