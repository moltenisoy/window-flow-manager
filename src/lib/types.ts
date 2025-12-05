export interface ProcessInfo {
  id: string
  title: string
  url: string
  memoryUsage: number
  type: 'web' | 'app' | 'document'
  timestamp: number
  icon: string
  content?: string
  color?: string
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
  stageManagerScrollMode: boolean
}

export interface QuickLaunchApp {
  id: string
  name: string
  icon: string
  url: string
}
