import { motion } from 'framer-motion'
import { ProcessInfo } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface SidebarThumbnailsProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  onKill: (id: string) => void
  position: 'left' | 'right'
  blurStrength: number
  thumbnailSize: 'small' | 'medium' | 'large'
}

export function SidebarThumbnails({ 
  processes, 
  selectedIndex, 
  onSelect, 
  onKill, 
  position,
  blurStrength,
  thumbnailSize
}: SidebarThumbnailsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [enlargedIndex, setEnlargedIndex] = useState<number | null>(null)

  const getSizeClasses = () => {
    switch (thumbnailSize) {
      case 'small': return 'h-20'
      case 'medium': return 'h-28'
      case 'large': return 'h-36'
    }
  }

  const getEnlargedSize = () => {
    switch (thumbnailSize) {
      case 'small': return 'h-40 w-80'
      case 'medium': return 'h-56 w-96'
      case 'large': return 'h-72 w-[32rem]'
    }
  }

  return (
    <div 
      className={cn(
        "h-full flex flex-col gap-3 p-4 overflow-y-auto transition-all duration-300",
        "border-border/50",
        position === 'left' ? 'border-r' : 'border-l'
      )}
      style={{
        backdropFilter: `blur(${blurStrength}px)`,
        background: `oklch(0.18 0.05 250 / ${0.3 + (blurStrength / 40)})`,
      }}
    >
      {processes.map((process, index) => {
        const isSelected = index === selectedIndex
        const isHovered = hoveredIndex === index
        const isEnlarged = enlargedIndex === index

        return (
          <motion.div
            key={process.id}
            layout
            initial={{ opacity: 0, x: position === 'left' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: position === 'left' ? -20 : 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {isEnlarged && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={cn(
                  "absolute z-50 rounded-xl overflow-hidden shadow-2xl",
                  getEnlargedSize(),
                  position === 'left' ? 'left-full ml-4' : 'right-full mr-4'
                )}
                style={{
                  backdropFilter: `blur(${blurStrength + 4}px)`,
                  background: `oklch(0.18 0.05 250 / 0.95)`,
                  border: '2px solid oklch(0.75 0.15 200 / 0.5)'
                }}
              >
                <div className="h-full flex flex-col p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="text-4xl flex-shrink-0">{process.favicon}</div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base mb-1">{process.title}</h3>
                        <p className="text-xs text-muted-foreground">{process.url}</p>
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6 flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        setEnlargedIndex(null)
                      }}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                  
                  <div className="flex-1 rounded-lg border-2 border-accent/30 flex items-center justify-center mb-3"
                    style={{
                      background: `oklch(0.12 0.03 250 / 0.6)`
                    }}
                  >
                    <div className="text-8xl">{process.favicon}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm font-mono">
                      <span className="text-muted-foreground">Memory:</span>
                      <span className="text-accent font-semibold">{process.memoryUsage.toFixed(1)} MB</span>
                    </div>
                    <div className="flex items-center justify-between text-sm font-mono">
                      <span className="text-muted-foreground">Type:</span>
                      <Badge variant="secondary" className="text-xs">{process.type}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm font-mono">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge 
                        variant="secondary" 
                        className={cn(
                          "text-xs",
                          process.isActive ? "bg-accent/30 text-accent" : "bg-muted"
                        )}
                      >
                        {process.isActive ? 'Active' : 'Background'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <motion.div
              className={cn(
                "relative rounded-lg overflow-hidden cursor-pointer transition-all",
                getSizeClasses(),
                isSelected && "ring-2 ring-accent shadow-lg shadow-accent/30",
                isHovered && "ring-2 ring-accent/50"
              )}
              style={{
                backdropFilter: `blur(${blurStrength}px)`,
                background: `oklch(0.20 0.04 250 / ${isSelected ? 0.9 : 0.7})`,
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(index)}
              onDoubleClick={() => setEnlargedIndex(isEnlarged ? null : index)}
            >
              <div className="h-full flex flex-col p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className={cn(
                      "flex-shrink-0",
                      thumbnailSize === 'small' && "text-xl",
                      thumbnailSize === 'medium' && "text-2xl",
                      thumbnailSize === 'large' && "text-3xl"
                    )}>
                      {process.favicon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={cn(
                        "font-semibold truncate",
                        thumbnailSize === 'small' && "text-xs",
                        thumbnailSize === 'medium' && "text-sm",
                        thumbnailSize === 'large' && "text-base"
                      )}>
                        {process.title}
                      </h3>
                    </div>
                  </div>
                  
                  {isHovered && process.id !== 'current-app' && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-5 w-5 flex-shrink-0 opacity-80 hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation()
                        onKill(process.id)
                      }}
                    >
                      <X size={12} />
                    </Button>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between">
                  {process.isActive && (
                    <Badge variant="secondary" className="text-[10px] bg-accent/30 text-accent px-1.5 py-0">
                      Active
                    </Badge>
                  )}
                  <span className={cn(
                    "font-mono text-muted-foreground ml-auto",
                    thumbnailSize === 'small' && "text-[10px]",
                    thumbnailSize === 'medium' && "text-xs",
                    thumbnailSize === 'large' && "text-sm"
                  )}>
                    {process.memoryUsage.toFixed(0)}MB
                  </span>
                </div>
              </div>

              {isSelected && (
                <motion.div
                  className="absolute inset-0 border-2 border-accent pointer-events-none"
                  layoutId="sidebar-selection"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  style={{
                    boxShadow: '0 0 20px oklch(0.75 0.15 200 / 0.4), inset 0 0 20px oklch(0.75 0.15 200 / 0.2)'
                  }}
                />
              )}
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}
