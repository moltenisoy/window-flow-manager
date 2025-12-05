import { motion } from 'framer-motion'
import { useState } from 'react'
import { QuickLaunchApp } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Plus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface AppDockProps {
  apps: QuickLaunchApp[]
  position: 'top' | 'bottom'
  blurStrength: number
  onAddApp?: () => void
}

export function AppDock({ apps, position, blurStrength, onAddApp }: AppDockProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const handleLaunch = (app: QuickLaunchApp) => {
    toast.success(`Launching ${app.name}`)
    if (app.url) {
      window.open(app.url, '_blank')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: position === 'bottom' ? 20 : -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "fixed left-1/2 -translate-x-1/2 z-40 px-4 py-3 rounded-2xl",
        "border border-border/50 shadow-2xl",
        position === 'bottom' ? 'bottom-4' : 'top-4'
      )}
      style={{
        backdropFilter: `blur(${blurStrength + 4}px)`,
        background: `oklch(0.15 0.04 250 / ${0.7 + (blurStrength / 50)})`,
      }}
    >
      <div className="flex items-center gap-2">
        {apps.map((app, index) => {
          const isHovered = hoveredIndex === index
          const distance = hoveredIndex !== null ? Math.abs(hoveredIndex - index) : 0
          const scale = isHovered ? 1.5 : hoveredIndex !== null && distance <= 2 ? 1 + (0.3 * (1 - distance / 3)) : 1

          return (
            <motion.button
              key={app.id}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-xl",
                "hover:bg-accent/10 transition-colors cursor-pointer",
                "focus:outline-none focus:ring-2 focus:ring-accent"
              )}
              style={{
                width: '60px',
                height: '60px',
              }}
              animate={{
                scale,
                y: isHovered ? (position === 'bottom' ? -12 : 12) : 0
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => handleLaunch(app)}
            >
              <div className="text-3xl mb-1">{app.icon}</div>
              
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={cn(
                    "absolute px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap",
                    "shadow-lg",
                    position === 'bottom' ? '-top-10' : '-bottom-10'
                  )}
                  style={{
                    backdropFilter: `blur(${blurStrength}px)`,
                    background: `oklch(0.18 0.05 250 / 0.95)`,
                    border: '1px solid oklch(0.3 0.08 250 / 0.5)'
                  }}
                >
                  {app.name}
                </motion.div>
              )}
            </motion.button>
          )
        })}

        <div className="w-px h-10 bg-border/50 mx-1" />

        <Button
          size="icon"
          variant="ghost"
          className="w-[60px] h-[60px] hover:bg-accent/10"
          onClick={onAddApp}
        >
          <Plus size={28} weight="bold" />
        </Button>
      </div>
    </motion.div>
  )
}
