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
    const windowsApps = [
      { title: 'Google Chrome', icon: '🌐', path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' },
      { title: 'Calculadora', icon: '🔢', path: 'C:\\Windows\\System32\\calc.exe' },
      { title: 'Bloc de notas', icon: '📝', path: 'C:\\Windows\\System32\\notepad.exe' },
      { title: 'Paint', icon: '🎨', path: 'C:\\Windows\\System32\\mspaint.exe' },
      { title: 'Microsoft Edge', icon: '🌊', path: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' },
      { title: 'Explorador de archivos', icon: '📁', path: 'C:\\Windows\\explorer.exe' },
      { title: 'Visual Studio Code', icon: '💻', path: 'C:\\Users\\User\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe' },
      { title: 'Spotify', icon: '🎵', path: 'C:\\Users\\User\\AppData\\Roaming\\Spotify\\Spotify.exe' }
    ]

    const randomCount = Math.floor(Math.random() * 4) + 3
    const selectedApps = windowsApps
      .sort(() => Math.random() - 0.5)
      .slice(0, randomCount)

    selectedApps.forEach((app, index) => {
      this.processes.push({
        id: `proc-${Date.now()}-${index}`,
        title: app.title,
        executablePath: app.path,
        windowHandle: Math.floor(Math.random() * 90000) + 10000,
        icon: app.icon,
        memoryUsage: Math.random() * 300 + 50,
        type: 'application',
        timestamp: Date.now() - (index * 15000)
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
        { title: 'Mozilla Firefox', icon: '🦊', path: 'C:\\Program Files\\Mozilla Firefox\\firefox.exe' },
        { title: 'Discord', icon: '💬', path: 'C:\\Users\\User\\AppData\\Local\\Discord\\app.exe' },
        { title: 'Photoshop', icon: '🖼️', path: 'C:\\Program Files\\Adobe\\Adobe Photoshop\\Photoshop.exe' }
      ]
      
      const randomApp = newApps[Math.floor(Math.random() * newApps.length)]
      
      const newProcess: ProcessInfo = {
        id: `proc-${Date.now()}`,
        title: randomApp.title,
        executablePath: randomApp.path,
        windowHandle: Math.floor(Math.random() * 90000) + 10000,
        icon: randomApp.icon,
        memoryUsage: Math.random() * 200 + 80,
        type: 'application',
        timestamp: Date.now()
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
