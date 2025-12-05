import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { AppSettings, ViewMode, SidebarPosition, DockPosition } from '@/lib/types'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: AppSettings
  onSettingsChange: (settings: AppSettings) => void
}

export function SettingsDialog({ open, onOpenChange, settings, onSettingsChange }: SettingsDialogProps) {
  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-effect border-2 max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Settings</DialogTitle>
          <DialogDescription>
            Customize your process manager experience
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[600px] pr-4">
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <Label htmlFor="default-view" className="text-base font-semibold">
                Default View Mode
              </Label>
              <Select
                value={settings.defaultView}
                onValueChange={(value: ViewMode) => updateSetting('defaultView', value)}
              >
                <SelectTrigger id="default-view">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="flip3d">Flip 3D Carousel</SelectItem>
                  <SelectItem value="stage">Stage Manager</SelectItem>
                  <SelectItem value="list">List View</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="animation-speed" className="text-base font-semibold">
                  Animation Speed
                </Label>
                <span className="text-sm font-mono text-muted-foreground">
                  {settings.animationSpeed.toFixed(1)}x
                </span>
              </div>
              <Slider
                id="animation-speed"
                min={0.5}
                max={2}
                step={0.1}
                value={[settings.animationSpeed]}
                onValueChange={([value]) => updateSetting('animationSpeed', value)}
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="blur-strength" className="text-base font-semibold">
                  Background Blur
                </Label>
                <span className="text-sm font-mono text-muted-foreground">
                  {settings.blurStrength}px
                </span>
              </div>
              <Slider
                id="blur-strength"
                min={0}
                max={20}
                step={1}
                value={[settings.blurStrength]}
                onValueChange={([value]) => updateSetting('blurStrength', value)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show-stats" className="text-base font-semibold">
                  Show System Statistics
                </Label>
                <p className="text-sm text-muted-foreground">
                  Display memory usage and process counts
                </p>
              </div>
              <Switch
                id="show-stats"
                checked={settings.showSystemStats}
                onCheckedChange={(checked) => updateSetting('showSystemStats', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="keyboard-shortcuts" className="text-base font-semibold">
                  Keyboard Shortcuts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Enable arrow keys and Enter for navigation
                </p>
              </div>
              <Switch
                id="keyboard-shortcuts"
                checked={settings.keyboardShortcuts}
                onCheckedChange={(checked) => updateSetting('keyboardShortcuts', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="sidebar-visible" className="text-base font-semibold">
                  Show Sidebar
                </Label>
                <p className="text-sm text-muted-foreground">
                  Display process thumbnails in sidebar
                </p>
              </div>
              <Switch
                id="sidebar-visible"
                checked={settings.sidebarVisible}
                onCheckedChange={(checked) => updateSetting('sidebarVisible', checked)}
              />
            </div>

            {settings.sidebarVisible && (
              <>
                <div className="space-y-3 ml-6">
                  <Label htmlFor="sidebar-position" className="text-sm font-semibold">
                    Sidebar Position
                  </Label>
                  <Select
                    value={settings.sidebarPosition}
                    onValueChange={(value: SidebarPosition) => updateSetting('sidebarPosition', value)}
                  >
                    <SelectTrigger id="sidebar-position">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3 ml-6">
                  <Label htmlFor="thumbnail-size" className="text-sm font-semibold">
                    Thumbnail Size
                  </Label>
                  <Select
                    value={settings.thumbnailSize}
                    onValueChange={(value: 'small' | 'medium' | 'large') => updateSetting('thumbnailSize', value)}
                  >
                    <SelectTrigger id="thumbnail-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="dock-visible" className="text-base font-semibold">
                  Show Quick Launch Dock
                </Label>
                <p className="text-sm text-muted-foreground">
                  Display dock with favorite apps
                </p>
              </div>
              <Switch
                id="dock-visible"
                checked={settings.dockVisible}
                onCheckedChange={(checked) => updateSetting('dockVisible', checked)}
              />
            </div>

            {settings.dockVisible && (
              <div className="space-y-3 ml-6">
                <Label htmlFor="dock-position" className="text-sm font-semibold">
                  Dock Position
                </Label>
                <Select
                  value={settings.dockPosition}
                  onValueChange={(value: DockPosition) => updateSetting('dockPosition', value)}
                >
                  <SelectTrigger id="dock-position">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="top">Top</SelectItem>
                    <SelectItem value="bottom">Bottom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
