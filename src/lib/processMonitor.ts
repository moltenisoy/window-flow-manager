import { ProcessInfo } from './types'

export class ProcessMonitor {
  private static instance: ProcessMonitor
  private processes: ProcessInfo[] = []
  private listeners: Array<(processes: ProcessInfo[]) => void> = []

  private constructor() {
    this.initializeProcesses()
  }

  static getInstance(): ProcessMonitor {
    if (!ProcessMonitor.instance) {
      ProcessMonitor.instance = new ProcessMonitor()
    }
    return ProcessMonitor.instance
  }

  private initializeProcesses() {
    const webWindows = [
      { 
        title: 'GitHub', 
        icon: '🐙', 
        url: 'https://github.com',
        type: 'web' as const,
        color: '#24292e'
      },
      { 
        title: 'Calculator', 
        icon: '🔢', 
        url: 'calculator',
        type: 'app' as const,
        color: '#2196F3'
      },
      { 
        title: 'Notes', 
        icon: '📝', 
        url: 'notes',
        type: 'app' as const,
        color: '#FFC107',
        content: 'Welcome to Notes!\n\nThis is a simple note-taking application.'
      },
      { 
        title: 'Weather', 
        icon: '🌤️', 
        url: 'weather',
        type: 'app' as const,
        color: '#03A9F4'
      },
      { 
        title: 'YouTube', 
        icon: '📺', 
        url: 'https://www.youtube.com',
        type: 'web' as const,
        color: '#FF0000'
      },
      { 
        title: 'Tasks', 
        icon: '✅', 
        url: 'tasks',
        type: 'app' as const,
        color: '#4CAF50'
      },
      { 
        title: 'Music Player', 
        icon: '🎵', 
        url: 'music',
        type: 'app' as const,
        color: '#9C27B0'
      },
      { 
        title: 'Wikipedia', 
        icon: '📚', 
        url: 'https://wikipedia.org',
        type: 'web' as const,
        color: '#000000'
      }
    ]

    const randomCount = Math.floor(Math.random() * 3) + 4
    const selectedApps = webWindows
      .sort(() => Math.random() - 0.5)
      .slice(0, randomCount)

    selectedApps.forEach((app, index) => {
      this.processes.push({
        id: `proc-${Date.now()}-${index}`,
        title: app.title,
        url: app.url,
        icon: app.icon,
        memoryUsage: Math.random() * 150 + 30,
        type: app.type,
        timestamp: Date.now() - (index * 15000),
        content: app.content,
        color: app.color
      })
    })
  }

  getProcesses(): ProcessInfo[] {
    return [...this.processes]
  }

  subscribe(listener: (processes: ProcessInfo[]) => void) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener)
    }
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.getProcesses()))
  }

  refreshProcesses() {
    this.processes = this.processes.map(proc => ({
      ...proc,
      memoryUsage: Math.max(50, proc.memoryUsage + (Math.random() - 0.5) * 10)
    }))

    if (Math.random() > 0.85 && this.processes.length < 10) {
      const newApps = [
        { title: 'Twitter', icon: '🐦', url: 'https://twitter.com', type: 'web' as const, color: '#1DA1F2' },
        { title: 'Chat', icon: '💬', url: 'chat', type: 'app' as const, color: '#7289DA' },
        { title: 'Gallery', icon: '🖼️', url: 'gallery', type: 'app' as const, color: '#E91E63' }
      ]
      
      const randomApp = newApps[Math.floor(Math.random() * newApps.length)]
      
      const newProcess: ProcessInfo = {
        id: `proc-${Date.now()}`,
        title: randomApp.title,
        url: randomApp.url,
        icon: randomApp.icon,
        memoryUsage: Math.random() * 100 + 40,
        type: randomApp.type,
        timestamp: Date.now(),
        color: randomApp.color
      }
      this.processes.push(newProcess)
    }

    this.notifyListeners()
  }

  killProcess(id: string) {
    const index = this.processes.findIndex(p => p.id === id)
    if (index > -1) {
      this.processes.splice(index, 1)
      this.notifyListeners()
    }
  }

  getSystemStats() {
    const totalMemory = this.processes.reduce((sum, proc) => sum + proc.memoryUsage, 0)

    return {
      totalProcesses: this.processes.length,
      totalMemory: totalMemory.toFixed(1),
      averageMemory: (totalMemory / this.processes.length).toFixed(1),
      uptime: Math.floor((Date.now() - Math.min(...this.processes.map(p => p.timestamp))) / 1000)
    }
  }
}
