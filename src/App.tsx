import { useEffect, useState, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { ProcessMonitor } from './lib/processMonitor'
import { ProcessInfo, AppSettings, ViewMode } from './lib/types'
import { WindowThumbnail } from './components/WindowThumbnail'
import { SettingsDialog } from './components/SettingsDialog'
import { Flip3DView } from './components/Flip3DView'
import { StageManagerView } from './components/StageManagerView'
import { ListView } from './components/ListView'
import { SystemStats } from './components/SystemStats'
import { SidebarThumbnails } from './components/SidebarThumbnails'
import { AppDock } from './components/AppDock'
import { toast } from 'sonner'

const defaultSettings: AppSettings = {
  defaultView: 'flip3d',
  carouselStyle: 'default',
  animationSpeed: 1,
  showSystemStats: false,
  keyboardShortcuts: true,
  sidebarPosition: 'left',
  sidebarVisible: false,
  dockVisible: false,
  dockPosition: 'bottom',
  blurStrength: 12,
  thumbnailSize: 'medium',
  processBlacklist: [],
  showMemoryOnThumbnails: true,
  uniformAspectRatio: true,
  autoHideEnabled: false,
  autoHideEdgeWidth: 50,
  autoHideEdgeHeight: 80,
  autoHideDelay: 300
}

function App() {
  const [allProcesses, setAllProcesses] = useState<ProcessInfo[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [stageSelectedIndex, setStageSelectedIndex] = useState<number | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useKV<AppSettings>('app-settings', defaultSettings)
  const [currentView, setCurrentView] = useState<ViewMode>('flip3d')
  const [isDragging, setIsDragging] = useState(false)
  const [draggedProcess, setDraggedProcess] = useState<ProcessInfo | null>(null)
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 })
  const [dragSize, setDragSize] = useState({ width: 500, height: 350 })
  const [isDocked, setIsDocked] = useState(false)
  const [dockedPosition, setDockedPosition] = useState({ x: 0, y: 0 })
  const [isHidden, setIsHidden] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const dragStartPos = useRef({ x: 0, y: 0 })
  const dragMode = useRef<'move' | 'resize' | null>(null)
  const longPressTimer = useRef<NodeJS.Timeout | null>(null)
  const hideTimer = useRef<NodeJS.Timeout | null>(null)
  const lastWheelClick = useRef<number>(0)

  const activeSettings = { ...defaultSettings, ...settings }

  const filteredProcesses = allProcesses.filter(
    process => !(activeSettings.processBlacklist || []).includes(process.title.toLowerCase())
  )

  useEffect(() => {
    setCurrentView(activeSettings.defaultView)
  }, [activeSettings.defaultView])

  useEffect(() => {
    const monitor = ProcessMonitor.getInstance()
    
    const updateProcesses = (newProcesses: ProcessInfo[]) => {
      setAllProcesses(newProcesses)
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
    if (!activeSettings.keyboardShortcuts || isDragging) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredProcesses.length - 1))
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (prev < filteredProcesses.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'Tab' && e.altKey) {
        e.preventDefault()
        if (e.shiftKey) {
          setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredProcesses.length - 1))
        } else {
          setSelectedIndex(prev => (prev < filteredProcesses.length - 1 ? prev + 1 : 0))
        }
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (filteredProcesses[selectedIndex]) {
          toast.success(`Focused: ${filteredProcesses[selectedIndex].title}`)
        }
      } else if (e.key === 'v' && e.ctrlKey) {
        e.preventDefault()
        const views: ViewMode[] = ['flip3d', 'stage', 'list']
        const currentIdx = views.indexOf(currentView)
        const nextView = views[(currentIdx + 1) % views.length]
        setCurrentView(nextView)
        toast.info(`View: ${nextView === 'flip3d' ? 'Carousel 3D' : nextView === 'stage' ? 'Stage Manager' : 'List'}`)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, filteredProcesses, isDragging, activeSettings.keyboardShortcuts, currentView])

  useEffect(() => {
    if (!activeSettings.autoHideEnabled) return

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })

      const windowHeight = window.innerHeight
      const edgeHeightPx = (activeSettings.autoHideEdgeHeight / 100) * windowHeight
      const isInVerticalZone = e.clientY >= (windowHeight - edgeHeightPx) / 2 && 
                                e.clientY <= (windowHeight + edgeHeightPx) / 2

      if (hideTimer.current) {
        clearTimeout(hideTimer.current)
        hideTimer.current = null
      }

      if (e.clientX <= activeSettings.autoHideEdgeWidth && isInVerticalZone && isHidden) {
        hideTimer.current = setTimeout(() => {
          setIsHidden(false)
        }, activeSettings.autoHideDelay)
      } else if (e.clientX > window.innerWidth / 3 && !isHidden) {
        hideTimer.current = setTimeout(() => {
          setIsHidden(true)
        }, activeSettings.autoHideDelay)
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 1) {
        e.preventDefault()
        const now = Date.now()
        if (now - lastWheelClick.current < 300) {
          setIsHidden(prev => !prev)
        }
        lastWheelClick.current = now
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mousedown', handleMouseDown)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mousedown', handleMouseDown)
      if (hideTimer.current) {
        clearTimeout(hideTimer.current)
      }
    }
  }, [activeSettings.autoHideEnabled, activeSettings.autoHideEdgeWidth, activeSettings.autoHideEdgeHeight, activeSettings.autoHideDelay, isHidden])

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (isDragging || isHidden) return
      
      e.preventDefault()
      
      const delta = Math.abs(e.deltaY)
      const threshold = 50
      
      if (delta > threshold) {
        if (e.deltaY > 0) {
          setSelectedIndex(prev => (prev < filteredProcesses.length - 1 ? prev + 1 : 0))
        } else {
          setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredProcesses.length - 1))
        }
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [filteredProcesses.length, isDragging, isHidden])

  useEffect(() => {
    if (selectedIndex >= filteredProcesses.length && filteredProcesses.length > 0) {
      setSelectedIndex(filteredProcesses.length - 1)
    }
  }, [filteredProcesses.length, selectedIndex])

  const handleKillProcess = (id: string) => {
    const monitor = ProcessMonitor.getInstance()
    monitor.killProcess(id)
    toast.success('Process terminated')
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setShowSettings(true)
  }

  const handleLeftClick = (index: number) => {
    if (isDragging) return
    setSelectedIndex(index)
    if (currentView === 'stage') {
      setStageSelectedIndex(index)
    }
    toast.success(`Focused: ${filteredProcesses[index].title}`)
  }

  const handleMouseDown = (e: React.MouseEvent, process: ProcessInfo, index: number) => {
    if (e.button !== 0) return
    
    longPressTimer.current = setTimeout(() => {
      setIsDragging(true)
      setIsDocked(false)
      setDraggedProcess(process)
      setDragPosition({ x: e.clientX - 250, y: e.clientY - 175 })
      dragStartPos.current = { x: e.clientX, y: e.clientY }
      dragMode.current = 'move'
    }, 300)
  }

  const handleMouseUp = () => {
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
    setIsDocked(false)
    dragMode.current = null
    setDragSize({ width: 500, height: 350 })
  }

  const dockWindow = () => {
    if (draggedProcess) {
      setIsDocked(true)
      setDockedPosition(dragPosition)
      setIsDragging(false)
      dragMode.current = null
      toast.success('Window docked')
    }
  }

  const undockWindow = () => {
    setIsDocked(false)
    setDraggedProcess(null)
    setDragSize({ width: 500, height: 350 })
  }

  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation()
    dragMode.current = 'resize'
    dragStartPos.current = { x: e.clientX, y: e.clientY }
  }

  if (filteredProcesses.length === 0) {
    return (
      <div className="fixed inset-0 flex items-center justify-center pointer-events-auto">
        <div className="glass-effect p-8 rounded-2xl border-2 border-accent/30 text-center">
          <h2 className="text-2xl font-bold mb-2">No Processes Found</h2>
          <p className="text-muted-foreground">Waiting for processes to appear...</p>
        </div>
        <Toaster position="top-right" theme="dark" />
      </div>
    )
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
              showMemory={activeSettings.showMemoryOnThumbnails}
              uniformAspectRatio={activeSettings.uniformAspectRatio}
            />
            
            <button
              onClick={dockWindow}
              className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-accent 
                         flex items-center justify-center hover:scale-110 active:scale-95
                         shadow-lg z-50 pointer-events-auto"
              title="Dock window"
            >
              <span className="text-accent-foreground text-lg font-bold">📌</span>
            </button>

            <button
              onClick={closeDragMode}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-destructive 
                         flex items-center justify-center hover:scale-110 active:scale-95
                         shadow-lg z-50 pointer-events-auto"
            >
              <span className="text-destructive-foreground text-lg font-bold">×</span>
            </button>

            <div
              onMouseDown={startResize}
              className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize
                         bg-accent/80 rounded-tl-lg flex items-center justify-center pointer-events-auto"
            >
              <div className="w-3 h-3 border-r-2 border-b-2 border-accent-foreground/50" />
            </div>
          </div>
        </div>
        
        <Toaster position="top-right" theme="dark" />
      </div>
    )
  }

  const mainContent = (
    <div 
      className="flex-1 overflow-hidden pointer-events-auto transition-all duration-500"
      onContextMenu={handleContextMenu}
      style={{
        backdropFilter: `blur(${activeSettings.blurStrength}px)`,
        opacity: isHidden ? 0 : 1,
        transform: isHidden ? 'translateX(-100%)' : 'translateX(0)',
      }}
    >
      {currentView === 'flip3d' && (
        <Flip3DView
          processes={filteredProcesses}
          selectedIndex={selectedIndex}
          onSelect={handleLeftClick}
          onKill={handleKillProcess}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          animationSpeed={activeSettings.animationSpeed}
          carouselStyle={activeSettings.carouselStyle}
          thumbnailSize={activeSettings.thumbnailSize}
          showMemory={activeSettings.showMemoryOnThumbnails}
          uniformAspectRatio={activeSettings.uniformAspectRatio}
        />
      )}
      
      {currentView === 'stage' && (
        <StageManagerView
          processes={filteredProcesses}
          selectedIndex={stageSelectedIndex}
          onSelect={handleLeftClick}
          onKill={handleKillProcess}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          thumbnailSize={activeSettings.thumbnailSize}
          showMemory={activeSettings.showMemoryOnThumbnails}
          uniformAspectRatio={activeSettings.uniformAspectRatio}
        />
      )}
      
      {currentView === 'list' && (
        <ListView
          processes={filteredProcesses}
          selectedIndex={selectedIndex}
          onSelect={handleLeftClick}
          onKill={handleKillProcess}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          thumbnailSize={activeSettings.thumbnailSize}
          showMemory={activeSettings.showMemoryOnThumbnails}
          uniformAspectRatio={activeSettings.uniformAspectRatio}
        />
      )}
    </div>
  )

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {activeSettings.autoHideEnabled && isHidden && (
        <div 
          className="fixed left-0 top-1/2 -translate-y-1/2 pointer-events-none z-50 transition-opacity duration-300"
          style={{
            width: activeSettings.autoHideEdgeWidth,
            height: `${activeSettings.autoHideEdgeHeight}%`,
            opacity: mousePosition.x <= activeSettings.autoHideEdgeWidth ? 0.3 : 0.1
          }}
        >
          <div className="w-full h-full bg-gradient-to-r from-accent/40 to-transparent rounded-r-lg border-r-2 border-accent/50" />
        </div>
      )}

      <div className="h-full flex">
        {activeSettings.sidebarVisible && activeSettings.sidebarPosition === 'left' && (
          <SidebarThumbnails
            processes={filteredProcesses}
            selectedIndex={selectedIndex}
            onSelect={handleLeftClick}
            position="left"
            size={activeSettings.thumbnailSize}
          />
        )}

        {mainContent}

        {activeSettings.sidebarVisible && activeSettings.sidebarPosition === 'right' && (
          <SidebarThumbnails
            processes={filteredProcesses}
            selectedIndex={selectedIndex}
            onSelect={handleLeftClick}
            position="right"
            size={activeSettings.thumbnailSize}
          />
        )}
      </div>

      {activeSettings.dockVisible && (
        <AppDock
          processes={filteredProcesses}
          selectedIndex={selectedIndex}
          onSelect={handleLeftClick}
          position={activeSettings.dockPosition}
        />
      )}

      {activeSettings.showSystemStats && (
        <SystemStats processes={filteredProcesses} />
      )}

      {isDocked && draggedProcess && (
        <div 
          className="fixed pointer-events-auto z-50"
          style={{
            left: dockedPosition.x,
            top: dockedPosition.y,
            width: dragSize.width,
            height: dragSize.height
          }}
        >
          <div className="relative w-full h-full">
            <WindowThumbnail
              process={draggedProcess}
              isSelected={true}
              onClick={() => {}}
              onKill={handleKillProcess}
              className="w-full h-full"
              showMemory={activeSettings.showMemoryOnThumbnails}
              uniformAspectRatio={activeSettings.uniformAspectRatio}
            />
            
            <button
              onClick={undockWindow}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-destructive 
                         flex items-center justify-center hover:scale-110 active:scale-95
                         shadow-lg z-50 pointer-events-auto"
            >
              <span className="text-destructive-foreground text-lg font-bold">×</span>
            </button>
          </div>
        </div>
      )}
      
      <SettingsDialog 
        open={showSettings} 
        onOpenChange={setShowSettings}
        settings={activeSettings}
        onSettingsChange={(newSettings) => setSettings(newSettings)}
      />
      
      <Toaster position="top-right" theme="dark" />
    </div>
  )
}

export default App
