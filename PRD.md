# Planning Guide

A sophisticated window management and process monitoring dashboard that brings the visual elegance of Flip 3D and Stage Manager to the web, displaying real browser processes, tabs, and system information with smooth 3D transitions and intuitive controls.

**Experience Qualities**:
1. **Fluid** - Smooth 3D transitions and animations that feel responsive and natural, making window switching feel effortless
2. **Informative** - Clear visual hierarchy showing process details, memory usage, and system statistics at a glance
3. **Powerful** - Quick keyboard shortcuts and intuitive controls that make managing multiple windows feel seamless

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This requires multiple view modes (Flip 3D carousel, Stage Manager grid, list view), real-time process monitoring, keyboard shortcut handling, 3D transformations, and persistent user preferences across sessions.

## Essential Features

### 3D Flip View (Carousel Mode)
- **Functionality**: Display processes/windows in a 3D carousel with perspective depth, allowing users to rotate through items
- **Purpose**: Provides an immersive, visual way to browse and select from running processes
- **Trigger**: User clicks "Flip 3D" mode button or presses Alt+Tab simulation
- **Progression**: User activates mode → Processes arrange in 3D carousel → User navigates with arrow keys/scroll → Selected process highlights → User clicks or presses Enter to focus
- **Success criteria**: Smooth 3D rotation with 60fps, visible process thumbnails, clear selection indicator

### Stage Manager Grid View
- **Functionality**: Organize processes in a grid layout with larger thumbnails on the right and smaller ones stacked on the left
- **Purpose**: Mimics macOS Stage Manager for efficient spatial organization of multiple windows
- **Trigger**: User clicks "Stage Manager" mode button
- **Progression**: User activates mode → Processes arrange with featured item on right, others on left → User clicks any thumbnail → Selection slides to featured position → Smooth transition completes
- **Success criteria**: Fluid animations between positions, clear visual hierarchy, responsive to clicks

### Real Process Monitoring
- **Functionality**: Display actual browser tabs, their URLs, memory usage estimates, and refresh with live data
- **Purpose**: Provides genuine system insight rather than fake placeholder data
- **Trigger**: App loads and continuously polls for updates
- **Progression**: App initializes → Fetches browser tab data → Displays in selected view mode → Polls every 2 seconds for updates → Reflects changes in real-time
- **Success criteria**: Shows real tab titles and URLs, updates when tabs open/close, displays favicon when available

### Keyboard Shortcuts
- **Functionality**: Support Alt+Tab (or Ctrl+Tab for web), arrow keys for navigation, Enter to select, Escape to close
- **Purpose**: Enables power users to navigate without touching the mouse
- **Trigger**: User presses keyboard combination
- **Progression**: User presses shortcut → Modal opens in last-used view mode → Arrow keys navigate → Visual indicator follows selection → Enter confirms → Modal closes smoothly
- **Success criteria**: All shortcuts work reliably, visual feedback is immediate, no conflicts with browser defaults

### Settings Panel
- **Functionality**: Configure default view mode, keyboard shortcuts, animation speed, theme preferences
- **Purpose**: Allows personalization and accessibility adjustments
- **Trigger**: User clicks settings icon in header
- **Progression**: User opens settings → Sees current preferences → Changes options → Settings auto-save via useKV → Changes apply immediately
- **Success criteria**: All settings persist across sessions, changes reflect instantly in UI

### System Statistics Dashboard
- **Functionality**: Display estimated tab memory usage, total process count, uptime simulation, and performance metrics
- **Purpose**: Provides context about system resource usage
- **Trigger**: Always visible in the header or sidebar
- **Progression**: App loads → Fetches/calculates metrics → Updates display → Refreshes periodically
- **Success criteria**: Numbers feel realistic, update smoothly without jumps, clear units and labels

## Edge Case Handling

- **No Tabs Open**: Display a helpful empty state encouraging the user to open browser tabs to see real data
- **Single Process**: Show minimal UI optimized for one item, hide navigation controls
- **Performance Mode**: Automatically reduce animation complexity if frame rate drops below 30fps
- **Long Process Names**: Truncate with ellipsis and show full name on hover
- **Keyboard Focus Loss**: Restore focus to modal when user tabs back from external window
- **Rapid View Switching**: Debounce view changes to prevent animation conflicts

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

Animations should emphasize depth, dimensionality, and fluidity. The Flip 3D carousel should rotate with realistic perspective and easing. Stage Manager transitions should feel like physical cards sliding and scaling into position. All interactions should have subtle micro-animations - buttons compress on press, cards lift on hover, selections pulse gently.

## Component Selection

- **Components**: 
  - Dialog for settings modal with custom styling
  - Button for mode switchers and action triggers with hover states
  - Card for process/window thumbnails with shadow depth
  - Tabs for switching between Flip 3D, Stage Manager, and List views
  - Badge for process status indicators (active, background, system)
  - Separator for dividing header sections
  - Tooltip for showing full process names and keyboard shortcuts
  - ScrollArea for process lists that overflow
  - Switch for settings toggles (animations on/off, etc.)
  
- **Customizations**: 
  - Custom 3D carousel component using Three.js for Flip 3D view
  - Custom Stage Manager layout with framer-motion for smooth position transitions
  - Custom keyboard shortcut handler with visual overlay
  - Glassmorphism effect on cards using backdrop-filter
  
- **States**: 
  - Buttons: Default with subtle glow, hover with scale(1.05) and brightness increase, active with scale(0.95) and glow intensify, disabled with 50% opacity
  - Cards: Default with border, hover with lift (translateY(-4px)) and enhanced shadow, selected with cyan border and inner glow, dragging with increased scale and opacity
  
- **Icon Selection**: 
  - Phosphor Icons: SquaresFour (grid view), Stack (stage manager), Cube (3D flip), Gear (settings), X (close), CaretLeft/Right (navigation), Play/Pause (process control)
  
- **Spacing**: 
  - Container padding: p-6 (24px)
  - Card gaps: gap-4 (16px) for grid, gap-2 (8px) for list items
  - Section spacing: mb-8 (32px) between major sections
  - Button padding: px-4 py-2 (16px horizontal, 8px vertical)
  
- **Mobile**: 
  - Disable 3D Flip mode on mobile (performance), default to Stage Manager grid
  - Stack header controls vertically on screens < 640px
  - Reduce card sizes to fit 2 columns on mobile instead of 4
  - Use drawer component for settings instead of dialog on mobile
  - Increase touch targets to minimum 48px
