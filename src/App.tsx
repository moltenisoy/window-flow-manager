import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { ProcessMonitor } from './lib/processMonitor'
import { ProcessInfo, ViewMode, AppSettings, QuickLaunchApp } from './lib/types'
import { SystemStats } from './components/SystemStats'
import { ListView } from './components/ListView'
import { StageManagerView } from './components/StageManagerView'
import { Flip3DView } from './components/Flip3DView'
import { SettingsDialog } from './components/SettingsDialog'
import { SidebarThumbnails } from './components/SidebarThumbnails'
import { CentralView } from './components/CentralView'
import { AppDock } from './components/AppDock'
import { KeyboardShortcutsHelper } from './components/KeyboardShortcutsHelper'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Gear, Stack, Cube, SquaresFour, Sidebar, Eye, EyeSlash } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function App() {
  const [processes, setProcesses] = useState<ProcessInfo[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('stage')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [systemStats, setSystemStats] = useState({
    totalProcesses: 0,
    activeProcesses: 0,
    totalMemory: '0',
    averageMemory: '0',
    uptime: 0
  })

  const [settings, setSettings] = useKV<AppSettings>('app-settings', {
    defaultView: 'stage',
    animationSpeed: 1,
    showSystemStats: true,
    keyboardShortcuts: true,
    sidebarPosition: 'left',
    sidebarVisible: true,
    dockVisible: true,
    dockPosition: 'bottom',
    blurStrength: 12,
    thumbnailSize: 'medium'
  })

  const [quickLaunchApps] = useKV<QuickLaunchApp[]>('quick-launch-apps', [
    { id: '1', name: 'GitHub', icon: '🐙', url: 'https://github.com' },
    { id: '2', name: 'VS Code', icon: '💻', url: 'https://vscode.dev' },
    { id: '3', name: 'Stack Overflow', icon: '📚', url: 'https://stackoverflow.com' },
    { id: '4', name: 'MDN Docs', icon: '📖', url: 'https://developer.mozilla.org' },
    { id: '5', name: 'TypeScript', icon: '🔷', url: 'https://www.typescriptlang.org' },
    { id: '6', name: 'React', icon: '⚛️', url: 'https://react.dev' },
  ])

  const currentSettings = settings ?? {
    defaultView: 'stage' as ViewMode,
    animationSpeed: 1,
    showSystemStats: true,
    keyboardShortcuts: true,
    sidebarPosition: 'left' as const,
    sidebarVisible: true,
    dockVisible: true,
    dockPosition: 'bottom' as const,
    blurStrength: 12,
    thumbnailSize: 'medium' as const
  }

  useEffect(() => {
    const monitor = ProcessMonitor.getInstance()
    
    const updateProcesses = (newProcesses: ProcessInfo[]) => {
      setProcesses(newProcesses)
      setSystemStats(monitor.getSystemStats())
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
    if (!currentSettings.keyboardShortcuts) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : processes.length - 1))
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => (prev < processes.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (processes[selectedIndex]) {
          toast.success(`Focused: ${processes[selectedIndex].title}`)
        }
      } else if (e.key === 's' || e.key === 'S') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault()
          toggleSidebar()
        }
      } else if (e.key === 'Escape') {
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, processes, currentSettings.keyboardShortcuts, currentSettings.sidebarVisible])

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

  const handleSettingsChange = (newSettings: AppSettings) => {
    setSettings(newSettings)
    toast.success('Settings saved')
  }

  const toggleSidebar = () => {
    setSettings((current) => ({
      ...(current ?? currentSettings),
      sidebarVisible: !currentSettings.sidebarVisible
    }))
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <div className="relative h-screen">
        <div 
          className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/10 pointer-events-none" 
          style={{
            backdropFilter: `blur(${currentSettings.blurStrength / 2}px)`
          }}
        />
        <div 
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, oklch(0.3 0.08 250 / 0.1) 0px, transparent 1px, transparent 40px, oklch(0.3 0.08 250 / 0.1) 41px),
              repeating-linear-gradient(90deg, oklch(0.3 0.08 250 / 0.1) 0px, transparent 1px, transparent 40px, oklch(0.3 0.08 250 / 0.1) 41px)
            `
          }}
        />
        
        <div className="relative z-10 h-full flex">
          {currentSettings.sidebarVisible && currentSettings.sidebarPosition === 'left' && (
            <div className="w-64 flex-shrink-0 border-r border-border/30">
              <SidebarThumbnails
                processes={processes}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
                onKill={handleKillProcess}
                position="left"
                blurStrength={currentSettings.blurStrength}
                thumbnailSize={currentSettings.thumbnailSize}
              />
            </div>
          )}

          <div className="flex-1 flex flex-col overflow-hidden">
            <header 
              className="px-6 py-4 border-b border-border/30"
              style={{
                backdropFilter: `blur(${currentSettings.blurStrength + 4}px)`,
                background: `oklch(0.15 0.04 250 / 0.7)`,
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <Button
                    size="icon"
                    variant="secondary"
                    onClick={toggleSidebar}
                    className="glass-effect"
                  >
                    {currentSettings.sidebarVisible ? <EyeSlash size={20} /> : <Eye size={20} />}
                  </Button>
                  
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                      <span className="text-accent">⚡</span>
                      Process Manager
                    </h1>
                  </div>
                </div>
                
                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => setSettingsOpen(true)}
                  className="glass-effect"
                >
                  <Gear size={24} />
                </Button>
              </div>

              {currentSettings.showSystemStats && (
                <div 
                  className="rounded-xl p-3"
                  style={{
                    backdropFilter: `blur(${currentSettings.blurStrength}px)`,
                    background: `oklch(0.18 0.05 250 / 0.6)`,
                  }}
                >
                  <SystemStats {...systemStats} />
                </div>
              )}
            </header>

            <div className="flex-1 overflow-hidden">
              <div className="h-full p-6">
                <div className="mb-4">
                  <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)}>
                    <TabsList 
                      className="glass-effect"
                      style={{
                        backdropFilter: `blur(${currentSettings.blurStrength}px)`,
                        background: `oklch(0.18 0.05 250 / 0.7)`,
                      }}
                    >
                      <TabsTrigger value="flip3d" className="gap-2">
                        <Cube size={18} />
                        Flip 3D
                      </TabsTrigger>
                      <TabsTrigger value="stage" className="gap-2">
                        <Stack size={18} />
                        Stage Manager
                      </TabsTrigger>
                      <TabsTrigger value="list" className="gap-2">
                        <SquaresFour size={18} />
                        List View
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div 
                  className="rounded-2xl h-[calc(100%-4rem)] overflow-hidden"
                  style={{
                    backdropFilter: `blur(${currentSettings.blurStrength}px)`,
                    background: `oklch(0.15 0.04 250 / 0.4)`,
                  }}
                >
                  {processes.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <p className="text-muted-foreground text-lg">Loading processes...</p>
                    </div>
                  ) : viewMode === 'flip3d' ? (
                    <Flip3DView
                      processes={processes}
                      selectedIndex={selectedIndex}
                      onSelect={setSelectedIndex}
                      onKill={handleKillProcess}
                    />
                  ) : viewMode === 'stage' ? (
                    currentSettings.sidebarVisible ? (
                      <CentralView
                        process={processes[selectedIndex]}
                        onKill={handleKillProcess}
                        blurStrength={currentSettings.blurStrength}
                      />
                    ) : (
                      <StageManagerView
                        processes={processes}
                        selectedIndex={selectedIndex}
                        onSelect={setSelectedIndex}
                        onKill={handleKillProcess}
                      />
                    )
                  ) : (
                    <div className="p-6 h-full overflow-y-auto">
                      <ListView
                        processes={processes}
                        selectedIndex={selectedIndex}
                        onSelect={setSelectedIndex}
                        onKill={handleKillProcess}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {currentSettings.sidebarVisible && currentSettings.sidebarPosition === 'right' && (
            <div className="w-64 flex-shrink-0 border-l border-border/30">
              <SidebarThumbnails
                processes={processes}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
                onKill={handleKillProcess}
                position="right"
                blurStrength={currentSettings.blurStrength}
                thumbnailSize={currentSettings.thumbnailSize}
              />
            </div>
          )}
        </div>

        {currentSettings.dockVisible && (
          <AppDock
            apps={quickLaunchApps ?? []}
            position={currentSettings.dockPosition}
            blurStrength={currentSettings.blurStrength}
            onAddApp={() => toast.info('Add app feature coming soon!')}
          />
        )}
      </div>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={currentSettings}
        onSettingsChange={handleSettingsChange}
      />
      
      <KeyboardShortcutsHelper />
      
      <Toaster position="top-right" theme="dark" />
    </div>
  )
}

export default App