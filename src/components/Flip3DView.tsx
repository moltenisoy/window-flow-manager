import { ProcessInfo, CarouselStyle, ThumbnailSize } from '@/lib/types'
import { WindowThumbnail } from './WindowThumbnail'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

interface Flip3DViewProps {
  processes: ProcessInfo[]
  selectedIndex: number
  onSelect: (index: number) => void
  onKill: (id: string) => void
  onMouseDown: (e: React.MouseEvent, process: ProcessInfo, index: number) => void
  onMouseUp: () => void
  animationSpeed: number
  carouselStyle: CarouselStyle
  thumbnailSize: ThumbnailSize
  showMemory?: boolean
  uniformAspectRatio?: boolean
}

const sizeMap = {
  small: { width: 280, height: 200 },
  medium: { width: 350, height: 250 },
  large: { width: 450, height: 320 },
  xlarge: { width: 550, height: 400 }
}

export function Flip3DView({ 
  processes, 
  selectedIndex, 
  onSelect, 
  onKill, 
  onMouseDown, 
  onMouseUp,
  animationSpeed,
  carouselStyle,
  thumbnailSize,
  showMemory = false,
  uniformAspectRatio = true
}: Flip3DViewProps) {
  const handlePrevious = () => {
    onSelect(selectedIndex > 0 ? selectedIndex - 1 : processes.length - 1)
  }

  const handleNext = () => {
    onSelect(selectedIndex < processes.length - 1 ? selectedIndex + 1 : 0)
  }

  const dimensions = sizeMap[thumbnailSize]
  const transitionDuration = 0.5 / animationSpeed

  const getCardStyle = (index: number) => {
    const diff = index - selectedIndex
    const isCenter = diff === 0

    switch (carouselStyle) {
      case 'diagonal': {
        const translateX = diff * 400
        const translateY = diff * 200
        const scale = isCenter ? 1 : Math.max(0.6, 1 - Math.abs(diff) * 0.2)
        const opacity = Math.max(0.3, 1 - Math.abs(diff) * 0.25)
        const zIndex = 100 - Math.abs(diff)

        return {
          opacity,
          transform: `
            translate(-50%, -50%)
            translateX(${translateX}px)
            translateY(${translateY}px)
            scale(${scale})
          `,
          zIndex,
          transition: `all ${transitionDuration}s cubic-bezier(0.4, 0, 0.2, 1)`,
          pointerEvents: isCenter ? ('auto' as const) : ('none' as const)
        }
      }

      case 'perspective45': {
        const angle = diff * 45
        const translateX = diff * 350
        const translateZ = -Math.abs(diff) * 300
        const rotateY = -angle
        const scale = isCenter ? 1 : Math.max(0.5, 1 - Math.abs(diff) * 0.25)
        const opacity = Math.max(0.2, 1 - Math.abs(diff) * 0.3)
        const zIndex = 100 - Math.abs(diff)

        return {
          opacity,
          transform: `
            translate(-50%, -50%)
            perspective(1500px)
            translateX(${translateX}px)
            translateZ(${translateZ}px)
            rotateY(${rotateY}deg)
            scale(${scale})
          `,
          zIndex,
          transition: `all ${transitionDuration}s cubic-bezier(0.4, 0, 0.2, 1)`,
          pointerEvents: isCenter ? ('auto' as const) : ('none' as const)
        }
      }

      case 'pseudo3d': {
        const layerDepth = Math.abs(diff)
        const translateX = diff * 300
        const translateY = layerDepth * 40
        const scale = isCenter ? 1 : Math.max(0.7, 1 - layerDepth * 0.15)
        const opacity = Math.max(0.4, 1 - layerDepth * 0.2)
        const zIndex = 100 - layerDepth
        const rotateX = diff > 0 ? layerDepth * 8 : -layerDepth * 8
        const rotateZ = diff * 5

        return {
          opacity,
          transform: `
            translate(-50%, -50%)
            perspective(2000px)
            translateX(${translateX}px)
            translateY(${translateY}px)
            rotateX(${rotateX}deg)
            rotateZ(${rotateZ}deg)
            scale(${scale})
          `,
          zIndex,
          transition: `all ${transitionDuration}s cubic-bezier(0.34, 1.56, 0.64, 1)`,
          pointerEvents: isCenter ? ('auto' as const) : ('none' as const)
        }
      }

      case 'default':
      default: {
        const angle = diff * 15
        const translateX = diff * 300
        const translateZ = -Math.abs(diff) * 200
        const scale = isCenter ? 1 : Math.max(0.6, 1 - Math.abs(diff) * 0.2)
        const opacity = Math.max(0.3, 1 - Math.abs(diff) * 0.3)
        const zIndex = 100 - Math.abs(diff)

        return {
          opacity,
          transform: `
            translate(-50%, -50%)
            perspective(1200px)
            translateX(${translateX}px)
            translateZ(${translateZ}px)
            rotateY(${-angle}deg)
            scale(${scale})
          `,
          zIndex,
          transition: `all ${transitionDuration}s cubic-bezier(0.4, 0, 0.2, 1)`,
          pointerEvents: isCenter ? ('auto' as const) : ('none' as const)
        }
      }
    }
  }

  return (
    <div className="relative h-full flex items-center justify-center">
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="relative" style={{ 
          width: dimensions.width, 
          height: uniformAspectRatio ? dimensions.height : Math.max(dimensions.height, 300)
        }}>
          {processes.map((process, index) => (
            <div
              key={process.id}
              className="absolute"
              style={{
                left: '50%',
                top: '50%',
                width: dimensions.width,
                height: uniformAspectRatio ? 'auto' : Math.max(dimensions.height, 300),
                ...getCardStyle(index)
              }}
              onMouseDown={(e) => onMouseDown(e, process, index)}
              onMouseUp={onMouseUp}
            >
              <WindowThumbnail
                process={process}
                isSelected={index === selectedIndex}
                onClick={() => index === selectedIndex && onSelect(index)}
                onKill={() => onKill(process.id)}
                showMemory={showMemory}
                uniformAspectRatio={uniformAspectRatio}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 pointer-events-auto">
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
