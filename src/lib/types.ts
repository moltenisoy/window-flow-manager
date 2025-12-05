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
export type CarouselStyle = 'default' | 'diagonal' | 'perspective45' | 'pseudo3d'
export type SidebarPosition = 'left' | 'right'
export type DockPosition = 'bottom' | 'top'
export type ThumbnailSize = 'small' | 'medium' | 'large' | 'xlarge'

export interface AppSettings {
  defaultView: ViewMode
  carouselStyle: CarouselStyle
  animationSpeed: number
  showSystemStats: boolean
  keyboardShortcuts: boolean
  sidebarPosition: SidebarPosition
  sidebarVisible: boolean
  dockVisible: boolean
  dockPosition: DockPosition
  blurStrength: number
  thumbnailSize: ThumbnailSize
  processBlacklist: string[]
  showMemoryOnThumbnails: boolean
  uniformAspectRatio: boolean
  autoHideEnabled: boolean
  autoHideEdgeWidth: number
  autoHideEdgeHeight: number
  autoHideDelay: number
}

export interface QuickLaunchApp {
  id: string
  name: string
  icon: string
  url: string
}
