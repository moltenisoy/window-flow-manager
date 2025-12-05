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
export type SidebarPosition = 'left' | 'right'
export type DockPosition = 'bottom' | 'top'

export interface AppSettings {
  defaultView: ViewMode
  animationSpeed: number
  showSystemStats: boolean
  keyboardShortcuts: boolean
  sidebarPosition: SidebarPosition
  sidebarVisible: boolean
  dockVisible: boolean
  dockPosition: DockPosition
  blurStrength: number
  thumbnailSize: 'small' | 'medium' | 'large'
}

export interface QuickLaunchApp {
  id: string
  name: string
  icon: string
  url: string
}
