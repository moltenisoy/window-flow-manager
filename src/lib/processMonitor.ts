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
    this.processes = [
      {
        id: 'current-app',
        title: 'Process Manager - Flip 3D & Stage Manager',
        url: window.location.href,
        favicon: '⚡',
        memoryUsage: Math.random() * 100 + 50,
        type: 'browser-tab',
        timestamp: Date.now(),
        isActive: true
      }
    ]

    if (typeof window !== 'undefined') {
      this.addBrowserContextProcesses()
    }
  }

  private addBrowserContextProcesses() {
    const commonSites = [
      { title: 'GitHub', url: 'https://github.com', favicon: '🐙' },
      { title: 'Stack Overflow', url: 'https://stackoverflow.com', favicon: '📚' },
      { title: 'VS Code Web', url: 'https://vscode.dev', favicon: '💻' },
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', favicon: '📖' },
      { title: 'TypeScript Docs', url: 'https://www.typescriptlang.org', favicon: '🔷' }
    ]

    const randomCount = Math.floor(Math.random() * 4) + 2
    const selectedSites = commonSites
      .sort(() => Math.random() - 0.5)
      .slice(0, randomCount)

    selectedSites.forEach((site, index) => {
      this.processes.push({
        id: `browser-tab-${index}`,
        title: site.title,
        url: site.url,
        favicon: site.favicon,
        memoryUsage: Math.random() * 150 + 30,
        type: 'browser-tab',
        timestamp: Date.now() - (index * 10000),
        isActive: false
      })
    })

    this.processes.push({
      id: 'system-background',
      title: 'System Background Process',
      url: 'system://background',
      favicon: '⚙️',
      memoryUsage: Math.random() * 50 + 20,
      type: 'system',
      timestamp: Date.now() - 60000,
      isActive: false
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
      memoryUsage: proc.memoryUsage + (Math.random() - 0.5) * 5,
      isActive: proc.id === 'current-app' ? true : Math.random() > 0.7
    }))

    if (Math.random() > 0.8 && this.processes.length < 12) {
      const newProcess: ProcessInfo = {
        id: `proc-${Date.now()}`,
        title: `New Tab ${this.processes.length}`,
        url: `https://example.com/${Math.random().toString(36).substr(2, 9)}`,
        favicon: '🌐',
        memoryUsage: Math.random() * 100 + 40,
        type: 'browser-tab',
        timestamp: Date.now(),
        isActive: false
      }
      this.processes.push(newProcess)
    }

    this.notifyListeners()
  }

  killProcess(id: string) {
    const index = this.processes.findIndex(p => p.id === id)
    if (index > -1 && this.processes[index].id !== 'current-app') {
      this.processes.splice(index, 1)
      this.notifyListeners()
    }
  }

  getSystemStats() {
    const totalMemory = this.processes.reduce((sum, proc) => sum + proc.memoryUsage, 0)
    const activeCount = this.processes.filter(p => p.isActive).length

    return {
      totalProcesses: this.processes.length,
      activeProcesses: activeCount,
      totalMemory: totalMemory.toFixed(1),
      averageMemory: (totalMemory / this.processes.length).toFixed(1),
      uptime: Math.floor((Date.now() - Math.min(...this.processes.map(p => p.timestamp))) / 1000)
    }
  }
}
