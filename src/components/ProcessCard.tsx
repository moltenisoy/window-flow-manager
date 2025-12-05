import { motion } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProcessInfo } from '@/lib/types'
import { useState } from 'react'

interface ProcessCardProps {
  process: ProcessInfo
  selected?: boolean
  onClick?: () => void
  onKill?: () => void
  style?: React.CSSProperties
}

export function ProcessCard({ process, selected, onClick, onKill, style }: ProcessCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      style={style}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        className={`process-card relative overflow-hidden cursor-pointer p-4 ${
          selected ? 'selected' : ''
        } ${process.isActive ? 'border-accent/50' : ''}`}
        onClick={onClick}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
        
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="text-3xl flex-shrink-0">{process.favicon}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">{process.title}</h3>
                <p className="text-xs text-muted-foreground truncate">{process.url}</p>
              </div>
            </div>
            
            {process.id !== 'current-app' && isHovered && (
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation()
                  onKill?.()
                }}
              >
                <X size={14} />
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={`text-xs font-mono ${
                  process.type === 'system' ? 'bg-destructive/20 text-destructive' : 
                  process.type === 'background' ? 'bg-muted' : 
                  'bg-accent/20 text-accent'
                }`}
              >
                {process.type}
              </Badge>
              {process.isActive && (
                <Badge variant="secondary" className="text-xs bg-accent/30 text-accent">
                  Active
                </Badge>
              )}
            </div>
            
            <span className="text-xs font-mono text-muted-foreground">
              {process.memoryUsage.toFixed(1)} MB
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
