export interface ProcessInfo {
  id: string
  title: string
  url: string
  favicon: string
  memoryUsage: number
  type: 'browser-tab' | 'system' | 'background'
  timestamp: number
  isActive: boolean
}

export type ViewMode = 'flip3d' | 'stage' | 'list'

export interface AppSettings {
  defaultView: ViewMode
  animationSpeed: number
  showSystemStats: boolean
  keyboardShortcuts: boolean
}
