import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { ProcessMonitor } from './lib/processMonitor'
import { ProcessInfo } from './lib/types'
import { WindowThumbnail } from './components/WindowThumbnail'
import { toast } from 'sonner'

function App() {
  const [processes, setProcesses] = useState<ProcessInfo[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)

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
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, processes])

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

  if (processes.length === 0) {
    return null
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
              >
                <WindowThumbnail
                  process={process}
                  isSelected={isCenter}
                  onClick={() => setSelectedIndex(index)}
                  onKill={handleKillProcess}
                />
              </div>
            )
          })}
        </div>
      </div>
      
      <Toaster position="top-right" theme="dark" />
    </div>
  )
}

export default App
