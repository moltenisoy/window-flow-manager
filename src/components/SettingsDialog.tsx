import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { AppSettings, ViewMode, SidebarPosition, DockPosition, CarouselStyle, ThumbnailSize } from '@/lib/types'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { X } from '@phosphor-icons/react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: AppSettings
  onSettingsChange: (settings: AppSettings) => void
}

export function SettingsDialog({ open, onOpenChange, settings, onSettingsChange }: SettingsDialogProps) {
  const [blacklistInput, setBlacklistInput] = useState('')

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value })
  }

  const addToBlacklist = () => {
    if (blacklistInput.trim() && !settings.processBlacklist.includes(blacklistInput.toLowerCase().trim())) {
      updateSetting('processBlacklist', [...settings.processBlacklist, blacklistInput.toLowerCase().trim()])
      setBlacklistInput('')
    }
  }

  const removeFromBlacklist = (item: string) => {
    updateSetting('processBlacklist', settings.processBlacklist.filter(i => i !== item))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-effect border-2 max-w-6xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Settings</DialogTitle>
          <DialogDescription>
            Customize your window manager experience
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[65vh] pr-4">
          <div className="grid grid-cols-2 gap-6 py-4">
            <div className="space-y-6">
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
                    <SelectItem value="flip3d">3D Carousel</SelectItem>
                    <SelectItem value="stage">Stage Manager</SelectItem>
                    <SelectItem value="list">List View</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {settings.defaultView === 'flip3d' && (
                <div className="space-y-3 ml-6">
                  <Label htmlFor="carousel-style" className="text-sm font-semibold">
                    Carousel Style
                  </Label>
                  <Select
                    value={settings.carouselStyle}
                    onValueChange={(value: CarouselStyle) => updateSetting('carouselStyle', value)}
                  >
                    <SelectTrigger id="carousel-style">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default 3D</SelectItem>
                      <SelectItem value="diagonal">Diagonal Layout</SelectItem>
                      <SelectItem value="perspective45">45° Perspective</SelectItem>
                      <SelectItem value="pseudo3d">Pseudo 3D Stack</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Choose how windows are arranged in carousel mode
                  </p>
                </div>
              )}

              <Separator />

              <div className="space-y-3">
                <Label htmlFor="thumbnail-size" className="text-base font-semibold">
                  Thumbnail Size
                </Label>
                <Select
                  value={settings.thumbnailSize}
                  onValueChange={(value: ThumbnailSize) => updateSetting('thumbnailSize', value)}
                >
                  <SelectTrigger id="thumbnail-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="xlarge">Extra Large</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Controls the size of window thumbnails across all views
                </p>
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
                  <Label htmlFor="show-memory" className="text-base font-semibold">
                    Show Memory on Thumbnails
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Display RAM usage badge on each thumbnail
                  </p>
                </div>
                <Switch
                  id="show-memory"
                  checked={settings.showMemoryOnThumbnails}
                  onCheckedChange={(checked) => updateSetting('showMemoryOnThumbnails', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="uniform-aspect" className="text-base font-semibold">
                    Uniform Aspect Ratio
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Show all thumbnails with uniform 16:9 dimensions
                  </p>
                </div>
                <Switch
                  id="uniform-aspect"
                  checked={settings.uniformAspectRatio}
                  onCheckedChange={(checked) => updateSetting('uniformAspectRatio', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="keyboard-shortcuts" className="text-base font-semibold">
                    Keyboard Shortcuts
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Arrow keys, Alt+Tab, Enter, Ctrl+V
                  </p>
                </div>
                <Switch
                  id="keyboard-shortcuts"
                  checked={settings.keyboardShortcuts}
                  onCheckedChange={(checked) => updateSetting('keyboardShortcuts', checked)}
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="stage-scroll-mode" className="text-base font-semibold">
                    Stage Manager Scroll Mode
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Enable mouse wheel scrolling with zoom effect in Stage Manager
                  </p>
                </div>
                <Switch
                  id="stage-scroll-mode"
                  checked={settings.stageManagerScrollMode}
                  onCheckedChange={(checked) => updateSetting('stageManagerScrollMode', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="auto-hide" className="text-base font-semibold">
                    Auto-Hide Thumbnails
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Hide/show with mouse wheel double-click or left edge
                  </p>
                </div>
                <Switch
                  id="auto-hide"
                  checked={settings.autoHideEnabled}
                  onCheckedChange={(checked) => updateSetting('autoHideEnabled', checked)}
                />
              </div>

              {settings.autoHideEnabled && (
                <div className="space-y-4 ml-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="edge-width" className="text-sm font-semibold">
                        Horizontal Detection Zone
                      </Label>
                      <span className="text-sm font-mono text-muted-foreground">
                        {settings.autoHideEdgeWidth}px
                      </span>
                    </div>
                    <Slider
                      id="edge-width"
                      min={20}
                      max={200}
                      step={10}
                      value={[settings.autoHideEdgeWidth]}
                      onValueChange={([value]) => updateSetting('autoHideEdgeWidth', value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      How far from the left edge triggers show
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="edge-height" className="text-sm font-semibold">
                        Vertical Detection Zone
                      </Label>
                      <span className="text-sm font-mono text-muted-foreground">
                        {settings.autoHideEdgeHeight}%
                      </span>
                    </div>
                    <Slider
                      id="edge-height"
                      min={20}
                      max={100}
                      step={5}
                      value={[settings.autoHideEdgeHeight]}
                      onValueChange={([value]) => updateSetting('autoHideEdgeHeight', value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Vertical area (centered) that triggers show
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="hide-delay" className="text-sm font-semibold">
                        Activation Delay
                      </Label>
                      <span className="text-sm font-mono text-muted-foreground">
                        {settings.autoHideDelay}ms
                      </span>
                    </div>
                    <Slider
                      id="hide-delay"
                      min={0}
                      max={1000}
                      step={50}
                      value={[settings.autoHideDelay]}
                      onValueChange={([value]) => updateSetting('autoHideDelay', value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Delay before showing/hiding
                    </p>
                  </div>
                </div>
              )}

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
              )}

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="dock-visible" className="text-base font-semibold">
                    Show Quick Launch Dock
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Display dock with quick process switching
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

              <Separator />

              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-base font-semibold">
                    Process Blacklist
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Hide specific processes by name (case-insensitive). Click to remove.
                  </p>
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Enter process name..."
                    value={blacklistInput}
                    onChange={(e) => setBlacklistInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        addToBlacklist()
                      }
                    }}
                  />
                  <Button onClick={addToBlacklist}>Add</Button>
                </div>

                {settings.processBlacklist.length > 0 ? (
                  <div className="p-3 rounded-lg bg-muted/50 border border-border">
                    <div className="text-xs font-semibold text-muted-foreground mb-2">
                      Hidden Processes ({settings.processBlacklist.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {settings.processBlacklist.map((item) => (
                        <Badge
                          key={item}
                          variant="secondary"
                          className="px-3 py-1 cursor-pointer hover:bg-destructive/20 transition-colors"
                          onClick={() => removeFromBlacklist(item)}
                        >
                          {item}
                          <X size={14} className="ml-2" weight="bold" />
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-muted/20 border border-dashed border-border text-center">
                    <p className="text-xs text-muted-foreground">No processes hidden</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
