import { motion } from 'framer-motion'
import { ProcessInfo, ThumbnailSize } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface SidebarThumbnailsProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  position: 'left' | 'right'
  size: ThumbnailSize
}

export function SidebarThumbnails({ 
  processes, 
  selectedIndex, 
  onSelect, 
  position,
  size
}: SidebarThumbnailsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const getSizeClasses = () => {
    switch (size) {
      case 'small': return 'h-16 w-28'
      case 'medium': return 'h-20 w-36'
      case 'large': return 'h-24 w-44'
      case 'xlarge': return 'h-32 w-52'
    }
  }

  return (
    <div 
      className={cn(
        "h-full flex flex-col gap-3 p-4 overflow-y-auto pointer-events-auto",
        "glass-effect border-border/50",
        position === 'left' ? 'border-r' : 'border-l'
      )}
    >
      {processes.map((process, index) => {
        const isSelected = index === selectedIndex

        return (
          <motion.div
            key={process.id}
            layout
            initial={{ opacity: 0, x: position === 'left' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            onClick={() => onSelect(index)}
          >
            <motion.div
              className={cn(
                "relative rounded-lg overflow-hidden cursor-pointer transition-all",
                getSizeClasses(),
                "glass-effect border",
                isSelected && "ring-2 ring-accent shadow-lg shadow-accent/30 border-accent",
                !isSelected && "border-border/30 hover:border-accent/50"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="h-full flex items-center justify-center p-2">
                <div className={cn(
                  "flex-shrink-0 mr-2",
                  size === 'small' && "text-lg",
                  size === 'medium' && "text-2xl",
                  size === 'large' && "text-3xl",
                  size === 'xlarge' && "text-4xl"
                )}>
                  {process.favicon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={cn(
                    "font-semibold truncate",
                    size === 'small' && "text-xs",
                    size === 'medium' && "text-sm",
                    size === 'large' && "text-base",
                    size === 'xlarge' && "text-lg"
                  )}>
                    {process.title}
                  </h3>
                  {(size === 'large' || size === 'xlarge') && (
                    <p className="text-xs text-muted-foreground truncate">
                      {process.memoryUsage.toFixed(0)} MB
                    </p>
                  )}
                </div>
              </div>

              {isSelected && (
                <motion.div
                  className="absolute inset-0 border-2 border-accent pointer-events-none rounded-lg"
                  layoutId="sidebar-selection"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}
