import { motion } from 'framer-motion'
import { useState } from 'react'
import { ProcessInfo, DockPosition } from '@/lib/types'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface AppDockProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  position: DockPosition
}

export function AppDock({ processes, selectedIndex, onSelect, position }: AppDockProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const handleClick = (index: number) => {
    onSelect(index)
    toast.success(`Switched to: ${processes[index].title}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: position === 'bottom' ? 20 : -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "fixed left-1/2 -translate-x-1/2 z-40 px-4 py-3 rounded-2xl pointer-events-auto",
        "glass-effect border border-border/50 shadow-2xl",
        position === 'bottom' ? 'bottom-4' : 'top-20'
      )}
    >
      <div className="flex items-center gap-2">
        {processes.slice(0, 10).map((process, index) => {
          const isHovered = hoveredIndex === index
          const isSelected = selectedIndex === index
          const distance = hoveredIndex !== null ? Math.abs(hoveredIndex - index) : 0
          const scale = isHovered ? 1.5 : hoveredIndex !== null && distance <= 2 ? 1 + (0.3 * (1 - distance / 3)) : 1

          return (
            <motion.button
              key={process.id}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-xl",
                "hover:bg-accent/10 transition-colors cursor-pointer",
                "focus:outline-none focus:ring-2 focus:ring-accent",
                isSelected && "bg-accent/20"
              )}
              style={{
                width: '50px',
                height: '50px',
              }}
              animate={{
                scale,
                y: isHovered ? (position === 'bottom' ? -12 : 12) : 0
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => handleClick(index)}
            >
              <div className="text-2xl">{process.favicon}</div>
              
              {isSelected && (
                <motion.div
                  className="absolute bottom-0 w-1 h-1 rounded-full bg-accent"
                  layoutId="dock-indicator"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}

              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={cn(
                    "absolute px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap",
                    "glass-effect shadow-lg border border-border/50 z-50",
                    position === 'bottom' ? '-top-12' : '-bottom-12'
                  )}
                >
                  {process.title}
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
