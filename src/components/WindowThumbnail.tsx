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
  const generateThumbnailPattern = (url: string) => {
    const hash = url.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const hue = hash % 360
    const saturation = 40 + (hash % 30)
    const lightness = 20 + (hash % 15)
    
    return {
      background: `linear-gradient(135deg, 
        oklch(${lightness / 100} ${saturation / 100} ${hue}) 0%,
        oklch(${(lightness + 10) / 100} ${(saturation + 10) / 100} ${(hue + 30) % 360}) 50%,
        oklch(${(lightness + 5) / 100} ${saturation / 100} ${(hue + 60) % 360}) 100%
      )`
    }
  }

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
          style={generateThumbnailPattern(process.url)}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-black/60" />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-4xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{process.favicon}</div>
          </div>

          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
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
        style={generateThumbnailPattern(process.url)}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-black/60" />
        
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-4 border-2 border-white/40 rounded-lg" />
          <div className="absolute top-8 left-8 right-8 h-2 bg-white/30 rounded" />
          <div className="absolute top-14 left-8 right-16 h-2 bg-white/20 rounded" />
          <div className="absolute top-20 left-8 right-12 h-2 bg-white/20 rounded" />
          <div className="absolute bottom-8 left-8 right-8 h-16 bg-white/20 rounded" />
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <div className={cn(
            "text-center space-y-4 p-6 bg-black/30 backdrop-blur-sm rounded-lg",
            featured && "p-12"
          )}>
            <div className={cn(
              "drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]",
              featured ? "text-9xl" : "text-6xl"
            )}>
              {process.favicon}
            </div>
            <div className="space-y-2">
              <h3 className={cn(
                "font-semibold text-white drop-shadow-lg line-clamp-2",
                featured ? "text-3xl" : "text-xl"
              )}>
                {process.title}
              </h3>
              <p className={cn(
                "text-white/80 font-mono line-clamp-1 drop-shadow",
                featured ? "text-base" : "text-sm"
              )}>
                {new URL(process.url).hostname}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        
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
      )}
    </motion.div>
  )
}
