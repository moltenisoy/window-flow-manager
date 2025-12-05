import { ProcessInfo } from '@/lib/types'
import { X } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface WindowThumbnailProps {
  process: ProcessInfo
  isSelected: boolean
  onClick: () => void
  onKill: (id: string) => void
  style?: React.CSSProperties
  className?: string
}

export function WindowThumbnail({ 
  process, 
  isSelected, 
  onClick, 
  onKill,
  style,
  className
}: WindowThumbnailProps) {
  return (
    <motion.div
      layout
      onClick={onClick}
      className={cn(
        "relative rounded-xl overflow-hidden cursor-pointer group",
        "bg-card border-2 transition-all duration-300",
        isSelected 
          ? "border-accent shadow-[0_0_30px_rgba(77,212,232,0.5)] scale-105" 
          : "border-border/50 hover:border-accent/50",
        className
      )}
      style={style}
      whileHover={{ scale: isSelected ? 1.05 : 1.08 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <div className="aspect-video bg-gradient-to-br from-primary/30 via-secondary/20 to-muted/30 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-4 p-6">
            <div className="text-6xl">{process.favicon}</div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground/90 line-clamp-2">
                {process.title}
              </h3>
              <p className="text-sm text-muted-foreground font-mono line-clamp-1">
                {process.url}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <div 
          className="absolute top-0 left-0 right-0 h-8 bg-card/90 backdrop-blur-sm border-b border-border/30 
                     flex items-center px-3 gap-2"
        >
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-destructive/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <div className="flex-1 text-xs text-foreground/60 truncate px-2">
            {process.title}
          </div>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation()
          onKill(process.id)
        }}
        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-destructive/90 
                   backdrop-blur-sm flex items-center justify-center
                   opacity-0 group-hover:opacity-100 transition-opacity
                   hover:bg-destructive hover:scale-110 active:scale-95"
      >
        <X size={16} weight="bold" className="text-destructive-foreground" />
      </button>

      <div className="absolute bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border/30 p-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground font-mono">
            {process.memoryUsage.toFixed(1)} MB
          </span>
          <span className={cn(
            "px-2 py-0.5 rounded-full font-medium",
            process.isActive 
              ? "bg-accent/20 text-accent" 
              : "bg-muted/50 text-muted-foreground"
          )}>
            {process.isActive ? 'Active' : 'Background'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
