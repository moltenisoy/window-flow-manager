import { motion, AnimatePresence } from 'framer-motion'
import { ProcessInfo, ThumbnailSize } from '@/lib/types'
import { WindowThumbnail } from './WindowThumbnail'
import { useEffect, useRef, useState } from 'react'

interface StageManagerViewProps {
  processes: ProcessInfo[]
  selectedIndex: number | null
  onSelect: (index: number) => void
  onKill: (id: string) => void
  onMouseDown: (e: React.MouseEvent, process: ProcessInfo, index: number) => void
  onMouseUp: () => void
  thumbnailSize: ThumbnailSize
  showMemory?: boolean
  uniformAspectRatio?: boolean
  scrollMode?: boolean
}

const sizeMap = {
  small: 140,
  medium: 180,
  large: 220,
  xlarge: 260
}

export function StageManagerView({ 
  processes, 
  selectedIndex, 
  onSelect, 
  onKill,
  onMouseDown,
  onMouseUp,
  thumbnailSize,
  showMemory = false,
  uniformAspectRatio = true,
  scrollMode = false
}: StageManagerViewProps) {
  const sidebarWidth = sizeMap[thumbnailSize]
  const hasFeaturedProcess = selectedIndex !== null && selectedIndex >= 0 && selectedIndex < processes.length
  const featuredProcess = hasFeaturedProcess ? processes[selectedIndex] : null
  const sidebarRef = useRef<HTMLDivElement>(null)
  const [scrollIndex, setScrollIndex] = useState(0)
  const [availableHeight, setAvailableHeight] = useState(0)

  useEffect(() => {
    if (!sidebarRef.current) return
    
    const updateHeight = () => {
      if (sidebarRef.current) {
        setAvailableHeight(sidebarRef.current.clientHeight)
      }
    }
    
    updateHeight()
    window.addEventListener('resize', updateHeight)
    return () => window.removeEventListener('resize', updateHeight)
  }, [])

  useEffect(() => {
    if (!scrollMode || !sidebarRef.current) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      
      const otherProcesses = processes.filter((_, idx) => !(hasFeaturedProcess && idx === selectedIndex))
      
      if (otherProcesses.length === 0) return
      
      if (e.deltaY > 0) {
        setScrollIndex(prev => (prev + 1) % otherProcesses.length)
      } else {
        setScrollIndex(prev => (prev - 1 + otherProcesses.length) % otherProcesses.length)
      }
    }

    const sidebar = sidebarRef.current
    sidebar.addEventListener('wheel', handleWheel, { passive: false })
    return () => sidebar.removeEventListener('wheel', handleWheel)
  }, [scrollMode, processes, selectedIndex, hasFeaturedProcess])

  const otherProcesses = processes.filter((_, idx) => !(hasFeaturedProcess && idx === selectedIndex))
  const otherProcessesWithOriginalIndex = processes
    .map((process, idx) => ({ process, originalIdx: idx }))
    .filter(({ originalIdx }) => !(hasFeaturedProcess && originalIdx === selectedIndex))

  const baseThumbnailHeight = uniformAspectRatio ? sidebarWidth * 0.5625 + 40 : 160
  const gap = 12
  const totalItemsHeight = otherProcesses.length * baseThumbnailHeight + (otherProcesses.length - 1) * gap

  const fitsInView = totalItemsHeight <= availableHeight
  
  let dynamicThumbnailHeight = baseThumbnailHeight
  if (!scrollMode && !fitsInView && availableHeight > 0) {
    dynamicThumbnailHeight = (availableHeight - (otherProcesses.length - 1) * gap) / otherProcesses.length
  }

  if (scrollMode) {
    return (
      <div className="flex gap-6 h-full p-6">
        <div 
          ref={sidebarRef}
          className="flex flex-col gap-3 overflow-hidden relative"
          style={{ width: sidebarWidth }}
        >
          <div className="flex-1 flex items-center justify-center overflow-hidden relative">
            <AnimatePresence mode="sync">
              {otherProcessesWithOriginalIndex.map(({ process, originalIdx }, relativeIdx) => {
                const diff = relativeIdx - scrollIndex
                const absDiff = Math.abs(diff)
                const isCentered = diff === 0
                
                const scale = isCentered ? 1.2 : Math.max(0.5, 1 - absDiff * 0.15)
                const opacity = Math.max(0.2, 1 - absDiff * 0.3)
                const translateY = diff * (dynamicThumbnailHeight * 0.7)
                const zIndex = 100 - absDiff
                
                return (
                  <motion.div
                    key={process.id}
                    className="absolute"
                    initial={{ opacity: 0, y: translateY }}
                    animate={{ 
                      opacity, 
                      y: translateY,
                      scale,
                      zIndex
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    style={{
                      width: sidebarWidth,
                      height: dynamicThumbnailHeight,
                      pointerEvents: isCentered ? 'auto' : 'none'
                    }}
                    onMouseDown={(e) => onMouseDown(e, process, originalIdx)}
                    onMouseUp={onMouseUp}
                  >
                    <WindowThumbnail
                      process={process}
                      isSelected={isCentered}
                      onClick={() => onSelect(originalIdx)}
                      onKill={() => onKill(process.id)}
                      compact
                      showMemory={showMemory}
                      uniformAspectRatio={uniformAspectRatio}
                    />
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>

        <motion.div
          className="flex-1"
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <AnimatePresence mode="wait">
            {featuredProcess ? (
              <motion.div
                key={featuredProcess.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="h-full"
                onMouseDown={(e) => onMouseDown(e, featuredProcess, selectedIndex!)}
                onMouseUp={onMouseUp}
              >
                <div className="h-full flex flex-col gap-4">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold mb-1">{featuredProcess.title}</h2>
                    <p className="text-sm text-muted-foreground">{featuredProcess.url}</p>
                  </div>
                  
                  <div className="flex-1 flex items-center justify-center">
                    <div className="w-full h-full max-w-4xl">
                      <WindowThumbnail
                        process={featuredProcess}
                        isSelected={true}
                        onClick={() => onSelect(selectedIndex!)}
                        onKill={() => onKill(featuredProcess.id)}
                        featured
                      />
                    </div>
                  </div>

                  <div className="flex justify-center gap-6 text-sm font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Memoria:</span>
                      <span className="text-accent font-semibold">{featuredProcess.memoryUsage.toFixed(1)} MB</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Tipo:</span>
                      <span className="text-foreground font-semibold">{featuredProcess.type}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="flex gap-6 h-full p-6">
      <div 
        ref={sidebarRef}
        className="flex flex-col gap-3 overflow-hidden"
        style={{ width: sidebarWidth }}
      >
        <AnimatePresence mode="popLayout">
          {otherProcessesWithOriginalIndex.map(({ process, originalIdx }) => (
            <motion.div
              key={process.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onMouseDown={(e) => onMouseDown(e, process, originalIdx)}
              onMouseUp={onMouseUp}
              style={{
                height: dynamicThumbnailHeight,
                minHeight: dynamicThumbnailHeight
              }}
            >
              <WindowThumbnail
                process={process}
                isSelected={false}
                onClick={() => onSelect(originalIdx)}
                onKill={() => onKill(process.id)}
                compact
                showMemory={showMemory}
                uniformAspectRatio={uniformAspectRatio}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.div
        className="flex-1"
        layout
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <AnimatePresence mode="wait">
          {featuredProcess ? (
            <motion.div
              key={featuredProcess.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="h-full"
              onMouseDown={(e) => onMouseDown(e, featuredProcess, selectedIndex!)}
              onMouseUp={onMouseUp}
            >
              <div className="h-full flex flex-col gap-4">
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-1">{featuredProcess.title}</h2>
                  <p className="text-sm text-muted-foreground">{featuredProcess.url}</p>
                </div>
                
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-full h-full max-w-4xl">
                    <WindowThumbnail
                      process={featuredProcess}
                      isSelected={true}
                      onClick={() => onSelect(selectedIndex!)}
                      onKill={() => onKill(featuredProcess.id)}
                      featured
                    />
                  </div>
                </div>

                <div className="flex justify-center gap-6 text-sm font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Memoria:</span>
                    <span className="text-accent font-semibold">{featuredProcess.memoryUsage.toFixed(1)} MB</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Tipo:</span>
                    <span className="text-foreground font-semibold">{featuredProcess.type}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
