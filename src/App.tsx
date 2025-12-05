import { useEffect, useState, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { ProcessMonitor } from './lib/processMonitor'
import { ProcessInfo, AppSettings } from './lib/types'
import { WindowThumbnail } from './components/WindowThumbnail'
import { SettingsDialog } from './components/SettingsDialog'
import { toast } from 'sonner'

const defaultSettings: AppSettings = {
  defaultView: 'flip3d',
  animationSpeed: 1,
  showSystemStats: false,
  keyboardShortcuts: true,
  sidebarPosition: 'left',
  sidebarVisible: false,
  dockVisible: false,
  dockPosition: 'bottom',
  blurStrength: 12,
  thumbnailSize: 'medium'
}

function App() {
  const [processes, setProcesses] = useState<ProcessInfo[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useKV<AppSettings>('app-settings', defaultSettings)
  const [isDragging, setIsDragging] = useState(false)
  const [draggedProcess, setDraggedProcess] = useState<ProcessInfo | null>(null)
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 })
  const [dragSize, setDragSize] = useState({ width: 500, height: 350 })
  const dragStartPos = useRef({ x: 0, y: 0 })
  const dragMode = useRef<'move' | 'resize' | null>(null)
  const longPressTimer = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const monitor = ProcessMonitor.getInstance()
    
    const updateProcesses = (newProcesses: ProcessInfo[]) => {
      setProcesses(newProcesses)
    }

    updateProcesses(monitor.getProcesses())
    
    const unsubscribe = monitor.subscribe(updateProcesses)
    
    const interval = setInterval(() => {
      monitor.refreshProcesses()
    }, 3000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isDragging) return

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : processes.length - 1))
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (prev < processes.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'Tab' && e.altKey) {
        e.preventDefault()
        if (e.shiftKey) {
          setSelectedIndex(prev => (prev > 0 ? prev - 1 : processes.length - 1))
        } else {
          setSelectedIndex(prev => (prev < processes.length - 1 ? prev + 1 : 0))
        }
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (processes[selectedIndex]) {
          toast.success(`Focused: ${processes[selectedIndex].title}`)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, processes, isDragging])

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (isDragging) return
      
      e.preventDefault()
      if (e.deltaY > 0) {
        setSelectedIndex(prev => (prev < processes.length - 1 ? prev + 1 : 0))
      } else if (e.deltaY < 0) {
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : processes.length - 1))
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [processes.length, isDragging])

  useEffect(() => {
    if (selectedIndex >= processes.length && processes.length > 0) {
      setSelectedIndex(processes.length - 1)
    }
  }, [processes.length, selectedIndex])

  const handleKillProcess = (id: string) => {
    const monitor = ProcessMonitor.getInstance()
    monitor.killProcess(id)
    toast.success('Process terminated')
  }

  const handleContextMenu = (e: React.MouseEvent, process: ProcessInfo) => {
    e.preventDefault()
    setShowSettings(true)
  }

  const handleLeftClick = (index: number) => {
    if (isDragging) return
    setSelectedIndex(index)
    toast.success(`Focused: ${processes[index].title}`)
  }

  const handleMouseDown = (e: React.MouseEvent, process: ProcessInfo, index: number) => {
    if (e.button !== 0) return
    
    longPressTimer.current = setTimeout(() => {
      setIsDragging(true)
      setDraggedProcess(process)
      setDragPosition({ x: e.clientX - 250, y: e.clientY - 175 })
      dragStartPos.current = { x: e.clientX, y: e.clientY }
      dragMode.current = 'move'
    }, 300)
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging || !draggedProcess) return

      if (dragMode.current === 'move') {
        setDragPosition({
          x: e.clientX - 250,
          y: e.clientY - 175
        })
      } else if (dragMode.current === 'resize') {
        const deltaX = e.clientX - dragStartPos.current.x
        const deltaY = e.clientY - dragStartPos.current.y
        setDragSize(prev => ({
          width: Math.max(300, prev.width + deltaX),
          height: Math.max(200, prev.height + deltaY)
        }))
        dragStartPos.current = { x: e.clientX, y: e.clientY }
      }
    }

    const handleGlobalMouseUp = () => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current)
        longPressTimer.current = null
      }
    }

    window.addEventListener('mousemove', handleGlobalMouseMove)
    window.addEventListener('mouseup', handleGlobalMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove)
      window.removeEventListener('mouseup', handleGlobalMouseUp)
    }
  }, [isDragging, draggedProcess])

  const closeDragMode = () => {
    setIsDragging(false)
    setDraggedProcess(null)
    dragMode.current = null
    setDragSize({ width: 500, height: 350 })
  }

  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation()
    dragMode.current = 'resize'
    dragStartPos.current = { x: e.clientX, y: e.clientY }
  }

  if (processes.length === 0) {
    return null
  }

  if (isDragging && draggedProcess) {
    return (
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute pointer-events-auto cursor-move"
          style={{
            left: dragPosition.x,
            top: dragPosition.y,
            width: dragSize.width,
            height: dragSize.height,
            zIndex: 1000
          }}
        >
          <div className="relative w-full h-full">
            <WindowThumbnail
              process={draggedProcess}
              isSelected={true}
              onClick={() => {}}
              onKill={handleKillProcess}
              className="w-full h-full"
            />
            
            <button
              onClick={closeDragMode}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-destructive 
                         flex items-center justify-center hover:scale-110 active:scale-95
                         shadow-lg z-50"
            >
              <span className="text-destructive-foreground text-lg font-bold">×</span>
            </button>

            <div
              onMouseDown={startResize}
              className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize
                         bg-accent/80 rounded-tl-lg flex items-center justify-center"
            >
              <div className="w-3 h-3 border-r-2 border-b-2 border-accent-foreground/50" />
            </div>
          </div>
        </div>
        
        <Toaster position="top-right" theme="dark" />
      </div>
    )
  }

  const radius = 600
  const angleStep = (Math.PI * 0.6) / Math.max(processes.length - 1, 1)
  const startAngle = -Math.PI * 0.3

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative" style={{ width: '100vw', height: '100vh' }}>
          {processes.map((process, index) => {
            const isCenter = index === selectedIndex
            const distanceFromCenter = Math.abs(index - selectedIndex)
            
            let x, y, scale, zIndex, rotateY
            
            if (isCenter) {
              x = 0
              y = 50
              scale = 1.2
              zIndex = 100
              rotateY = 0
            } else {
              const angle = startAngle + (index * angleStep)
              const perspectiveFactor = 0.7
              
              x = Math.sin(angle) * radius * perspectiveFactor
              y = 50 + Math.cos(angle) * 150 - (distanceFromCenter * 20)
              scale = Math.max(0.4, 1 - (distanceFromCenter * 0.15))
              zIndex = 50 - distanceFromCenter
              rotateY = -angle * 20
            }

            return (
              <div
                key={process.id}
                className="absolute pointer-events-auto"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `
                    translate(-50%, -50%)
                    translateX(${x}px)
                    translateY(${y}px)
                    scale(${scale})
                    perspective(1200px)
                    rotateY(${rotateY}deg)
                  `,
                  zIndex,
                  width: '350px',
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  opacity: isCenter ? 1 : Math.max(0.6, 1 - (distanceFromCenter * 0.2))
                }}
                onContextMenu={(e) => handleContextMenu(e, process)}
                onMouseDown={(e) => handleMouseDown(e, process, index)}
                onMouseUp={handleMouseUp}
              >
                <WindowThumbnail
                  process={process}
                  isSelected={isCenter}
                  onClick={() => handleLeftClick(index)}
                  onKill={handleKillProcess}
                />
              </div>
            )
          })}
        </div>
      </div>
      
      <SettingsDialog 
        open={showSettings} 
        onOpenChange={setShowSettings}
        settings={settings || defaultSettings}
        onSettingsChange={(newSettings) => setSettings(newSettings)}
      />
      
      <Toaster position="top-right" theme="dark" />
    </div>
  )
}

export default App
