import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { ProcessMonitor } from './lib/processMonitor'
import { ProcessInfo, ViewMode, AppSettings } from './lib/types'
import { SystemStats } from './components/SystemStats'
import { ListView } from './components/ListView'
import { StageManagerView } from './components/StageManagerView'
import { Flip3DView } from './components/Flip3DView'
import { SettingsDialog } from './components/SettingsDialog'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Gear, Stack, Cube, SquaresFour } from '@phosphor-icons/react'
import { toast } from 'sonner'

function App() {
  const [processes, setProcesses] = useState<ProcessInfo[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('flip3d')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [systemStats, setSystemStats] = useState({
    totalProcesses: 0,
    activeProcesses: 0,
    totalMemory: '0',
    averageMemory: '0',
    uptime: 0
  })

  const [settings, setSettings] = useKV<AppSettings>('app-settings', {
    defaultView: 'flip3d',
    animationSpeed: 1,
    showSystemStats: true,
    keyboardShortcuts: true
  })

  const currentSettings = settings ?? {
    defaultView: 'flip3d' as ViewMode,
    animationSpeed: 1,
    showSystemStats: true,
    keyboardShortcuts: true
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
      } else if (e.key === 'Escape') {
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, processes, currentSettings.keyboardShortcuts])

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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/10 pointer-events-none" />
        <div 
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, oklch(0.3 0.08 250 / 0.1) 0px, transparent 1px, transparent 40px, oklch(0.3 0.08 250 / 0.1) 41px),
              repeating-linear-gradient(90deg, oklch(0.3 0.08 250 / 0.1) 0px, transparent 1px, transparent 40px, oklch(0.3 0.08 250 / 0.1) 41px)
            `
          }}
        />
        
        <div className="relative z-10 container mx-auto px-6 py-8">
          <header className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold tracking-tight mb-2 flex items-center gap-3">
                  <span className="text-accent">⚡</span>
                  Process Manager
                </h1>
                <p className="text-muted-foreground">
                  Real-time window management with Flip 3D and Stage Manager
                </p>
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
              <div className="glass-effect rounded-xl p-4">
                <SystemStats {...systemStats} />
              </div>
            )}
          </header>

          <div className="mb-6">
            <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)}>
              <TabsList className="glass-effect">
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

          <div className="glass-effect rounded-2xl p-6">
            {processes.length === 0 ? (
              <div className="text-center py-20">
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
              <StageManagerView
                processes={processes}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
                onKill={handleKillProcess}
              />
            ) : (
              <ListView
                processes={processes}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
                onKill={handleKillProcess}
              />
            )}
          </div>

          <footer className="mt-8 text-center text-sm text-muted-foreground">
            <p>Press arrow keys to navigate • Enter to focus • Ctrl+Tab for quick switch</p>
          </footer>
        </div>
      </div>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={currentSettings}
        onSettingsChange={handleSettingsChange}
      />
      
      <Toaster position="top-right" theme="dark" />
    </div>
  )
}

export default App