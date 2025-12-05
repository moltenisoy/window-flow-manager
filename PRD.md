# Planning Guide

A web-based window manager that displays live previews of actual web content in thumbnail windows. Each "window" shows real, interactive web content (URLs, apps, documents) that can be navigated and managed through an immersive 3D interface.

**Experience Qualities**:
1. **Live** - Thumbnails show actual, real-time web content rendered in iframes or canvas, not symbolic representations
2. **Interactive** - Windows contain functional web pages that can be interacted with and display their real content
3. **Immersive** - 3D carousel and stage manager views with actual content previews, creating a true window management experience

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This requires live web content rendering, multiple view modes (Flip 3D carousel, Stage Manager grid, list view), real-time content updates, keyboard shortcut handling, 3D transformations, and persistent user preferences across sessions.

## Essential Features

### Configurable Sidebar with Live Thumbnails
- **Functionality**: Display process thumbnails in a configurable sidebar (left or right) with live preview cards that show process details, memory usage, and status
- **Purpose**: Provides quick access to all running processes without leaving the main view
- **Trigger**: Always visible (toggleable), user clicks thumbnails to switch processes
- **Progression**: User hovers over thumbnail → Thumbnail scales up → User double-clicks → Enlarged preview appears → Shows full process details → Single click selects process in main view
- **Success criteria**: Smooth thumbnail animations, instant selection feedback, readable text at all sizes, live updates reflect process changes

### Central Active Window Area with Interactive Controls
- **Functionality**: Displays the currently selected process with full details, memory stats, and interactive controls including left-click to focus, right-click for settings, and long-press to drag/resize
- **Purpose**: Provides focused view of the active window with all relevant information and actions, including window manipulation
- **Trigger**: Automatically displays selected process from carousel, user can interact with left-click, right-click, or long-press
- **Progression**: User left-clicks → Process focuses with toast notification → User right-clicks → Settings dialog opens → User long-presses (300ms) → Other thumbnails disappear → Single draggable card appears → User can move card by dragging → User can resize from bottom-right corner → Close button appears top-right → User clicks X to exit drag mode
- **Success criteria**: Smooth transitions, long-press detection works reliably, dragging is smooth, resizing maintains aspect ratio feel, close button is always accessible, other windows hide cleanly during drag mode

### 3D Flip View (Carousel Mode)
- **Functionality**: Display processes/windows in a 3D carousel with perspective depth, allowing users to rotate through items
- **Purpose**: Provides an immersive, visual way to browse and select from running processes
- **Trigger**: User clicks "Flip 3D" mode button or presses Alt+Tab simulation
- **Progression**: User activates mode → Processes arrange in 3D carousel → User navigates with arrow keys/scroll → Selected process highlights → User clicks or presses Enter to focus
- **Success criteria**: Smooth 3D rotation with 60fps, visible process thumbnails, clear selection indicator

### Stage Manager Grid View
- **Functionality**: When sidebar is enabled, shows central focused view; when disabled, shows traditional Stage Manager layout with thumbnails on side and featured window
- **Purpose**: Mimics macOS Stage Manager for efficient spatial organization of multiple windows
- **Trigger**: User clicks "Stage Manager" mode button
- **Progression**: User activates mode → Processes arrange with featured item on right, others on left → User clicks any thumbnail → Selection slides to featured position → Smooth transition completes
- **Success criteria**: Fluid animations between positions, clear visual hierarchy, responsive to clicks

### Quick Launch Dock
- **Functionality**: Dock-like bar at top or bottom with favorite app shortcuts, magnification effect on hover, tooltips showing app names
- **Purpose**: Provides quick access to frequently used applications and websites
- **Trigger**: Always visible (toggleable), user hovers to see magnification effect, clicks to launch
- **Progression**: User hovers over app icon → Icon scales up with physics-based animation → Nearby icons slightly scale → User clicks → App launches in new tab → Toast notification confirms
- **Success criteria**: Smooth magnification physics, instant launch response, configurable position (top/bottom), persistent app list

### Semi-Transparent Backgrounds with Adjustable Blur
- **Functionality**: All UI elements use glassmorphism with configurable backdrop blur strength (0-20px)
- **Purpose**: Creates modern, sophisticated interface that feels premium and allows background visibility
- **Trigger**: Applied globally, adjustable via settings slider
- **Progression**: User opens settings → Adjusts blur slider → UI updates in real-time → All panels reflect new blur level → Setting persists across sessions
- **Success criteria**: Smooth real-time updates, performance maintained with blur enabled, all text remains readable at all blur levels

### Real Process Monitoring
- **Functionality**: Display real web applications and URLs with live rendering of their actual content in thumbnails
- **Purpose**: Provides genuine visual feedback of what each window contains, not just symbolic representations
- **Trigger**: App loads and continuously displays live content
- **Progression**: App initializes → Creates window instances with URLs → Renders actual content in thumbnails using WindowContent component → Scales down for thumbnail view → Updates in real-time
- **Success criteria**: Shows real application content, thumbnails accurately represent what's in each window, multiple app types supported (calculator, weather, music player, notes, tasks, web URLs)

### Keyboard Shortcuts
- **Functionality**: Support Alt+Tab (or Ctrl+Tab for web), arrow keys for navigation, mouse wheel scrolling, Enter to select, Escape to close
- **Purpose**: Enables power users to navigate without touching the mouse through keyboard or mouse wheel
- **Trigger**: User presses keyboard combination or scrolls mouse wheel
- **Progression**: User presses shortcut/scrolls → App cycles through processes → Arrow keys/wheel navigate → Visual indicator follows selection → Enter confirms → Process focuses
- **Success criteria**: All shortcuts work reliably including Alt+Tab forward/backward with Shift, mouse wheel scrolling, visual feedback is immediate, no conflicts with browser defaults

### Settings Panel
- **Functionality**: Configure default view mode, keyboard shortcuts, animation speed, theme preferences
- **Purpose**: Allows personalization and accessibility adjustments
- **Trigger**: User right-clicks on any window thumbnail
- **Progression**: User right-clicks on any card → Settings dialog opens → Sees current preferences → Changes options → Settings auto-save via useKV → Changes apply immediately
- **Success criteria**: All settings persist across sessions, changes reflect instantly in UI, accessible from any thumbnail

### System Statistics Dashboard
- **Functionality**: Display estimated tab memory usage, total process count, uptime simulation, and performance metrics
- **Purpose**: Provides context about system resource usage
- **Trigger**: Always visible in the header or sidebar
- **Progression**: App loads → Fetches/calculates metrics → Updates display → Refreshes periodically
- **Success criteria**: Numbers feel realistic, update smoothly without jumps, clear units and labels

## Edge Case Handling

- **No Tabs Open**: Display a helpful empty state encouraging the user to open browser tabs to see real data
- **Single Process**: Show minimal UI optimized for one item, hide navigation controls, sidebar still shows single thumbnail
- **Performance Mode**: Automatically reduce animation complexity and blur strength if frame rate drops below 30fps
- **Long Process Names**: Truncate with ellipsis in thumbnails and show full name on hover tooltip or in enlarged view
- **Keyboard Focus Loss**: Restore focus to main container when user tabs back from external window
- **Rapid View Switching**: Debounce view changes to prevent animation conflicts and layout thrashing
- **Sidebar Overflow**: ScrollArea automatically handles many processes, smooth scrolling with overflow indicators
- **Dock Overflow**: Horizontal scroll or wrap to second row if too many apps are added
- **Blur Performance**: Provide option to disable blur on lower-end devices, detect performance issues automatically
- **Enlarged Thumbnail Positioning**: Automatically position enlarged previews to avoid viewport edges, flip to opposite side if needed
- **Missing Favicons**: Fallback to emoji or first letter of process name when favicon unavailable

## Design Direction

The design should evoke a sense of technical sophistication and futuristic elegance - like a command center from a sci-fi interface. It should feel premium, responsive, and powerful, with smooth 3D transformations that make window management feel like an immersive experience rather than a mundane task.

## Color Selection

A dark, high-tech aesthetic with vibrant accent colors that pop against deep backgrounds.

- **Primary Color**: Deep space blue `oklch(0.25 0.08 250)` - Communicates depth, technology, and professionalism with a subtle blue tint
- **Secondary Colors**: 
  - Dark surface `oklch(0.18 0.05 250)` for cards and elevated surfaces
  - Darker background `oklch(0.12 0.03 250)` for the main canvas
- **Accent Color**: Electric cyan `oklch(0.75 0.15 200)` - High-tech, energetic color for CTAs, selection indicators, and active states
- **Foreground/Background Pairings**: 
  - Primary (Deep Blue #1a1f3a): White text `oklch(0.98 0 0)` - Ratio 12.3:1 ✓
  - Accent (Electric Cyan #4dd4e8): Dark text `oklch(0.15 0 0)` - Ratio 8.5:1 ✓
  - Background (Space Black #0f1220): Light gray text `oklch(0.85 0 0)` - Ratio 11.2:1 ✓

## Font Selection

Typography should feel modern, technical, and highly legible - combining geometric sans-serif for UI elements with a monospace font for technical data like memory usage and process IDs.

- **Typographic Hierarchy**:
  - H1 (App Title): Space Grotesk Bold / 32px / -0.02em letter spacing
  - H2 (Section Headers): Space Grotesk SemiBold / 20px / -0.01em letter spacing
  - Body (Process Names): Space Grotesk Regular / 16px / normal spacing
  - Technical Data (Memory, Stats): JetBrains Mono Regular / 14px / 0.05em spacing
  - Small Labels: Space Grotesk Medium / 12px / 0.03em spacing

## Animations

Animations should emphasize depth, dimensionality, and fluidity. The Flip 3D carousel should rotate with realistic perspective and easing. Stage Manager transitions should feel like physical cards sliding and scaling into position. The dock should have a macOS-like magnification effect with physics-based spring animations. Sidebar thumbnails scale on hover and have smooth layout transitions. The central view transitions with 3D rotation effects. All interactions should have subtle micro-animations - buttons compress on press, cards lift on hover, selections pulse gently with accent glow.

## Component Selection

- **Components**: 
  - Dialog for settings modal with custom styling and ScrollArea for long content
  - Button for mode switchers and action triggers with hover states
  - Card for process/window thumbnails with shadow depth
  - Tabs for switching between Flip 3D, Stage Manager, and List views
  - Badge for process status indicators (active, background, system)
  - Separator for dividing header sections
  - Tooltip for showing full process names and keyboard shortcuts
  - ScrollArea for process lists and sidebar that overflow
  - Switch for settings toggles (sidebar visibility, dock visibility, stats, etc.)
  - Slider for adjustable settings (blur strength, animation speed, thumbnail size)
  
- **Customizations**: 
  - Custom SidebarThumbnails component with live previews, hover enlargement, and double-click to expand
  - Custom CentralView component with 3D transition effects and fullscreen mode
  - Custom AppDock component with magnification physics and dynamic icon scaling
  - Custom 3D carousel component using framer-motion for Flip 3D view
  - Custom Stage Manager layout with dual modes (with/without sidebar)
  - Glassmorphism effect on all panels using backdrop-filter with configurable blur
  
- **States**: 
  - Buttons: Default with subtle glow, hover with scale(1.05) and brightness increase, active with scale(0.95) and glow intensify, disabled with 50% opacity
  - Cards: Default with border, hover with lift (translateY(-4px)) and enhanced shadow, selected with cyan border and inner glow, dragging with increased scale and opacity
  - Sidebar thumbnails: Default state, hover with scale(1.05), selected with accent ring, enlarged with floating overlay showing full details
  - Dock icons: Default size, hover with scale(1.5) and Y-axis translation, adjacent icons scale based on distance (1 + 0.3 * (1 - distance/3))
  
- **Icon Selection**: 
  - Phosphor Icons: SquaresFour (grid view), Stack (stage manager), Cube (3D flip), Gear (settings), X (close), CaretLeft/Right (navigation), Plus (add to dock), Eye/EyeSlash (toggle sidebar), ArrowsOut (fullscreen)
  
- **Spacing**: 
  - Container padding: p-6 (24px)
  - Card gaps: gap-4 (16px) for grid, gap-2 (8px) for list items, gap-3 (12px) for sidebar thumbnails
  - Section spacing: mb-4 (16px) between major sections in constrained layouts
  - Button padding: px-4 py-2 (16px horizontal, 8px vertical)
  - Sidebar width: w-64 (256px) fixed
  - Dock height: Dynamic based on icon size with p-3 (12px) padding
  
- **Mobile**: 
  - Disable 3D Flip mode on mobile (performance), default to List view
  - Hide sidebar automatically on screens < 1024px
  - Stack header controls vertically on screens < 640px
  - Reduce thumbnail sizes to small on mobile
  - Use drawer component for settings instead of dialog on mobile
  - Increase touch targets to minimum 48px
  - Dock icons reduce scale multiplier on mobile for better touch accuracy
