import { ProcessInfo } from '@/lib/types'
import { X } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { WindowContent } from './WindowContent'

interface WindowThumbnailProps {
  process: ProcessInfo
  isSelected: boolean
  onClick: () => void
  onKill: (id: string) => void
  style?: React.CSSProperties
  className?: string
  compact?: boolean
  featured?: boolean
  showMemory?: boolean
  uniformAspectRatio?: boolean
}

export function WindowThumbnail({ 
  process, 
  isSelected, 
  onClick, 
  onKill,
  style,
  className,
  compact = false,
  featured = false,
  showMemory = false,
  uniformAspectRatio = true
}: WindowThumbnailProps) {

  if (compact) {
    return (
      <motion.div
        layout
        onClick={onClick}
        className={cn(
          "relative rounded-lg overflow-hidden cursor-pointer group",
          "bg-card border transition-all duration-200",
          isSelected 
            ? "border-accent shadow-[0_0_20px_rgba(77,212,232,0.4)]" 
            : "border-border/50 hover:border-accent/50",
          uniformAspectRatio ? "aspect-video" : "min-h-[120px]",
          className
        )}
        style={style}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        <div 
          className={cn(
            "relative overflow-hidden",
            uniformAspectRatio ? "aspect-video" : "min-h-[120px]"
          )} 
        >
          <div className="w-full h-full scale-[0.35] origin-top-left">
            <WindowContent process={process} scale={0.35} />
          </div>

          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation()
            onKill(process.id)
          }}
          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive/90 
                     backdrop-blur-sm flex items-center justify-center
                     opacity-0 group-hover:opacity-100 transition-opacity
                     hover:bg-destructive hover:scale-110 active:scale-95 z-50"
        >
          <X size={12} weight="bold" className="text-destructive-foreground" />
        </button>

        {showMemory && (
          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/70 backdrop-blur-sm">
            <span className="text-xs text-white font-mono font-semibold">
              {process.memoryUsage.toFixed(0)} MB
            </span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border/30 px-2 py-1">
          <p className="text-xs text-foreground/80 truncate font-medium">
            {process.title}
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      layout
      onClick={onClick}
      className={cn(
        "relative rounded-xl overflow-hidden cursor-pointer group",
        "bg-card border-2 transition-all duration-300",
        isSelected 
          ? "border-accent shadow-[0_0_30px_rgba(77,212,232,0.5)]" 
          : "border-border/50 hover:border-accent/50",
        featured && "h-full",
        className
      )}
      style={style}
      whileHover={{ scale: featured ? 1 : (isSelected ? 1.05 : 1.08) }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <div 
        className={cn(
          "relative overflow-hidden",
          uniformAspectRatio 
            ? (featured ? "h-full" : "aspect-video")
            : (featured ? "h-full" : "min-h-[280px]")
        )}
      >
        <div className={cn(
          "w-full h-full origin-top-left",
          featured ? "scale-100" : "scale-[0.5]"
        )}>
          <WindowContent process={process} scale={featured ? 1 : 0.5} />
        </div>

        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        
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
                   hover:bg-destructive hover:scale-110 active:scale-95 z-50"
      >
        <X size={16} weight="bold" className="text-destructive-foreground" />
      </button>

      {showMemory && !featured && (
        <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/70 backdrop-blur-sm">
          <span className="text-xs text-white font-mono font-semibold">
            {process.memoryUsage.toFixed(0)} MB
          </span>
        </div>
      )}

      {!featured && !showMemory && (
        <div className="absolute bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border/30 p-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-mono">
              {process.memoryUsage.toFixed(1)} MB
            </span>
          </div>
        </div>
      )}
    </motion.div>
  )
}
