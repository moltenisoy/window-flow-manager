import { motion } from 'framer-motion'
import { ProcessInfo } from '@/lib/types'
import { ProcessCard } from './ProcessCard'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

interface Flip3DViewProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  onKill: (id: string) => void
}

export function Flip3DView({ processes, selectedIndex, onSelect, onKill }: Flip3DViewProps) {
  const handlePrevious = () => {
    onSelect(selectedIndex > 0 ? selectedIndex - 1 : processes.length - 1)
  }

  const handleNext = () => {
    onSelect(selectedIndex < processes.length - 1 ? selectedIndex + 1 : 0)
  }

  const getCardStyle = (index: number) => {
    const diff = index - selectedIndex
    const isVisible = Math.abs(diff) <= 2
    
    if (!isVisible) {
      return {
        opacity: 0,
        transform: 'translateX(0) scale(0.5) rotateY(0deg)',
        zIndex: 0,
        pointerEvents: 'none' as const
      }
    }

    const angle = diff * 15
    const translateX = diff * 300
    const translateZ = -Math.abs(diff) * 200
    const scale = 1 - Math.abs(diff) * 0.2
    const opacity = 1 - Math.abs(diff) * 0.3

    return {
      opacity,
      transform: `
        perspective(1200px)
        translateX(${translateX}px)
        translateZ(${translateZ}px)
        rotateY(${-angle}deg)
        scale(${scale})
      `,
      zIndex: 10 - Math.abs(diff),
      pointerEvents: diff === 0 ? ('auto' as const) : ('none' as const)
    }
  }

  return (
    <div className="relative h-[calc(100vh-240px)] min-h-[500px] flex items-center justify-center">
      <div className="relative w-full h-full flex items-center justify-center" style={{ perspective: '1200px' }}>
        <div className="relative w-[500px] h-[400px]">
          {processes.map((process, index) => (
            <motion.div
              key={process.id}
              className="absolute inset-0 flex items-center justify-center"
              initial={false}
              animate={getCardStyle(index)}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 25
              }}
            >
              <div className="w-[400px]">
                <ProcessCard
                  process={process}
                  selected={index === selectedIndex}
                  onClick={() => index === selectedIndex && onSelect(index)}
                  onKill={() => onKill(process.id)}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <Button
          size="lg"
          variant="secondary"
          onClick={handlePrevious}
          className="glass-effect"
        >
          <CaretLeft size={24} weight="bold" />
        </Button>
        
        <div className="glass-effect px-6 py-3 rounded-full">
          <span className="font-mono text-sm">
            {selectedIndex + 1} / {processes.length}
          </span>
        </div>
        
        <Button
          size="lg"
          variant="secondary"
          onClick={handleNext}
          className="glass-effect"
        >
          <CaretRight size={24} weight="bold" />
        </Button>
      </div>
    </div>
  )
}
