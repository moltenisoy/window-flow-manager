#!/usr/bin/env python3
"""
Window Flow Manager - Python Port
A transparent overlay application that displays real running OS processes.

Requirements:
- Python 3.8+
- psutil
- tkinter (usually comes with Python)
- Pillow (optional, for enhanced visuals)

Usage:
    python main.py

Keyboard shortcuts:
    - Arrow Left/Up: Select previous process
    - Arrow Right/Down: Select next process
    - Enter: Focus on selected (show info)
    - Escape: Exit application
    - 1/2/3: Switch views (Flip3D, Stage, List)
    - K: Kill selected process
    - R: Refresh processes
"""

import tkinter as tk
import sys
import os
from typing import List

# Add current directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from process_monitor import get_process_monitor
from types_def import ProcessInfo, ViewMode, AppSettings


class ProcessCard:
    """Represents a visual card for a process in the overlay."""
    
    def __init__(self, canvas: tk.Canvas, process: ProcessInfo, x: float, y: float,
                 width: float = 200, height: float = 140, is_selected: bool = False,
                 show_memory: bool = True):
        self.canvas = canvas
        self.process = process
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.is_selected = is_selected
        self.show_memory = show_memory
        self.items = []
        
    def draw(self, scale: float = 1.0, opacity: float = 1.0, rotation: float = 0):
        """Draw the process card on the canvas."""
        # Calculate scaled dimensions
        w = self.width * scale
        h = self.height * scale
        
        # Card background color based on selection
        if self.is_selected:
            bg_color = "#2d5a7b"  # Cyan tint for selected
            border_color = "#4dd4e8"  # Bright cyan border
            border_width = 3
        else:
            bg_color = "#1a1f3a"  # Dark blue
            border_color = "#3a4070"
            border_width = 1
        
        # Create rounded rectangle (approximated with polygon)
        x1, y1 = self.x - w/2, self.y - h/2
        x2, y2 = self.x + w/2, self.y + h/2
        radius = 12 * scale
        
        points = self._create_rounded_rect_points(x1, y1, x2, y2, radius)
        
        # Draw card background
        card_bg = self.canvas.create_polygon(
            points,
            fill=bg_color,
            outline=border_color,
            width=border_width,
            smooth=True
        )
        self.items.append(card_bg)
        
        # Draw glow effect for selected card
        if self.is_selected:
            glow = self.canvas.create_polygon(
                points,
                fill="",
                outline="#4dd4e8",
                width=6,
                smooth=True
            )
            self.items.insert(0, glow)
        
        # Draw icon
        icon_size = int(36 * scale)
        icon_text = self.canvas.create_text(
            self.x,
            self.y - h/4,
            text=self.process.icon,
            font=("Segoe UI Emoji", icon_size),
            fill="white"
        )
        self.items.append(icon_text)
        
        # Draw title
        title_size = max(10, int(14 * scale))
        title_text = self.canvas.create_text(
            self.x,
            self.y + h/8,
            text=self._truncate_text(self.process.title, 20),
            font=("Segoe UI", title_size, "bold"),
            fill="white"
        )
        self.items.append(title_text)
        
        # Draw memory info if enabled
        if self.show_memory:
            mem_size = max(8, int(11 * scale))
            mem_text = self.canvas.create_text(
                self.x,
                self.y + h/4 + 5*scale,
                text=f"{self.process.memory_mb:.1f} MB",
                font=("Consolas", mem_size),
                fill="#4dd4e8" if self.is_selected else "#8890b0"
            )
            self.items.append(mem_text)
        
        # Draw status indicator
        status_color = "#4CAF50" if self.process.status == "running" else "#FFA500"
        status_dot = self.canvas.create_oval(
            x2 - 16*scale, y1 + 8*scale,
            x2 - 8*scale, y1 + 16*scale,
            fill=status_color,
            outline=""
        )
        self.items.append(status_dot)
        
        return self.items
    
    def _create_rounded_rect_points(self, x1, y1, x2, y2, radius):
        """Create points for a rounded rectangle."""
        points = []
        # Top-left corner
        points.extend([x1 + radius, y1])
        # Top-right corner
        points.extend([x2 - radius, y1])
        points.extend([x2, y1])
        points.extend([x2, y1 + radius])
        # Bottom-right corner
        points.extend([x2, y2 - radius])
        points.extend([x2, y2])
        points.extend([x2 - radius, y2])
        # Bottom-left corner
        points.extend([x1 + radius, y2])
        points.extend([x1, y2])
        points.extend([x1, y2 - radius])
        # Back to top-left
        points.extend([x1, y1 + radius])
        points.extend([x1, y1])
        return points
    
    def _truncate_text(self, text: str, max_length: int) -> str:
        """Truncate text with ellipsis if too long."""
        if len(text) <= max_length:
            return text
        return text[:max_length-3] + "..."
    
    def clear(self):
        """Remove all items from canvas."""
        for item in self.items:
            self.canvas.delete(item)
        self.items = []


class WindowFlowManager:
    """Main application class for the transparent overlay window manager."""
    
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Window Flow Manager")
        
        # Get screen dimensions
        self.screen_width = self.root.winfo_screenwidth()
        self.screen_height = self.root.winfo_screenheight()
        
        # Configure window for transparent overlay
        self._setup_transparent_window()
        
        # Initialize state
        self.selected_index = 0
        self.processes: List[ProcessInfo] = []
        self.current_view = ViewMode.FLIP3D
        self.settings = AppSettings()
        self.cards: List[ProcessCard] = []
        
        # Initialize process monitor
        self.monitor = get_process_monitor()
        self.monitor.subscribe(self._on_processes_updated)
        
        # Create canvas
        self.canvas = tk.Canvas(
            self.root,
            width=self.screen_width,
            height=self.screen_height,
            bg='black',
            highlightthickness=0
        )
        self.canvas.pack(fill=tk.BOTH, expand=True)
        
        # Bind keyboard events
        self._bind_keyboard_events()
        
        # Initial draw
        self._update_processes()
        
        # Start auto-refresh
        self.monitor.start_auto_refresh(interval=3.0)
        
        # Schedule periodic UI refresh
        self._schedule_ui_refresh()
    
    def _setup_transparent_window(self):
        """Configure the window for transparent overlay mode."""
        # Remove window decorations
        self.root.overrideredirect(True)
        
        # Set window to fullscreen
        self.root.geometry(f"{self.screen_width}x{self.screen_height}+0+0")
        
        # Make window stay on top
        self.root.attributes('-topmost', True)
        
        # Platform-specific transparency
        try:
            # Windows transparency
            self.root.attributes('-transparentcolor', 'black')
            self.root.attributes('-alpha', 0.95)
        except tk.TclError:
            try:
                # Linux/X11 - try using compositing if available
                self.root.attributes('-alpha', 0.9)
            except tk.TclError:
                pass
        
        # Set window type hint for Linux (helps with compositing)
        try:
            self.root.attributes('-type', 'dock')
        except tk.TclError:
            pass
        
        # Focus the window
        self.root.focus_force()
    
    def _bind_keyboard_events(self):
        """Bind keyboard shortcuts."""
        self.root.bind('<Left>', lambda e: self._select_previous())
        self.root.bind('<Up>', lambda e: self._select_previous())
        self.root.bind('<Right>', lambda e: self._select_next())
        self.root.bind('<Down>', lambda e: self._select_next())
        self.root.bind('<Return>', lambda e: self._focus_selected())
        self.root.bind('<Escape>', lambda e: self._exit())
        self.root.bind('<Key-1>', lambda e: self._set_view(ViewMode.FLIP3D))
        self.root.bind('<Key-2>', lambda e: self._set_view(ViewMode.STAGE))
        self.root.bind('<Key-3>', lambda e: self._set_view(ViewMode.LIST))
        self.root.bind('<Key-k>', lambda e: self._kill_selected())
        self.root.bind('<Key-K>', lambda e: self._kill_selected())
        self.root.bind('<Key-r>', lambda e: self._refresh())
        self.root.bind('<Key-R>', lambda e: self._refresh())
        self.root.bind('<Key-q>', lambda e: self._exit())
        self.root.bind('<Key-Q>', lambda e: self._exit())
        
        # Mouse wheel for navigation
        self.root.bind('<MouseWheel>', self._on_mouse_wheel)
        self.root.bind('<Button-4>', lambda e: self._select_previous())  # Linux scroll up
        self.root.bind('<Button-5>', lambda e: self._select_next())      # Linux scroll down
        
        # Click to close on background
        self.canvas.bind('<Button-3>', lambda e: self._exit())  # Right click to exit
    
    def _on_mouse_wheel(self, event):
        """Handle mouse wheel scrolling."""
        if event.delta > 0:
            self._select_previous()
        else:
            self._select_next()
    
    def _select_previous(self):
        """Select the previous process."""
        if len(self.processes) > 0:
            self.selected_index = (self.selected_index - 1) % len(self.processes)
            self._redraw()
    
    def _select_next(self):
        """Select the next process."""
        if len(self.processes) > 0:
            self.selected_index = (self.selected_index + 1) % len(self.processes)
            self._redraw()
    
    def _focus_selected(self):
        """Show detailed info for selected process."""
        if self.processes and 0 <= self.selected_index < len(self.processes):
            proc = self.processes[self.selected_index]
            self._show_notification(f"Selected: {proc.title}\nPID: {proc.pid}\nMemory: {proc.memory_mb:.1f} MB")
    
    def _kill_selected(self):
        """Kill the selected process."""
        if self.processes and 0 <= self.selected_index < len(self.processes):
            proc = self.processes[self.selected_index]
            success = self.monitor.kill_process(proc.id)
            if success:
                self._show_notification(f"Terminated: {proc.title}")
            else:
                self._show_notification(f"Failed to terminate: {proc.title}")
    
    def _refresh(self):
        """Manually refresh the process list."""
        self.monitor.refresh_processes()
        self._show_notification("Processes refreshed")
    
    def _set_view(self, view: ViewMode):
        """Change the current view mode."""
        self.current_view = view
        self._redraw()
        view_names = {ViewMode.FLIP3D: "3D Flip", ViewMode.STAGE: "Stage Manager", ViewMode.LIST: "List"}
        self._show_notification(f"View: {view_names[view]}")
    
    def _exit(self):
        """Exit the application."""
        self.monitor.stop_auto_refresh()
        self.root.destroy()
    
    def _on_processes_updated(self, processes: List[ProcessInfo]):
        """Callback when processes are updated."""
        self.processes = processes
        # Ensure selected index is valid
        if len(self.processes) > 0:
            self.selected_index = min(self.selected_index, len(self.processes) - 1)
        else:
            self.selected_index = 0
        self._redraw()
    
    def _update_processes(self):
        """Update the process list."""
        self.processes = self.monitor.get_processes()
        self._redraw()
    
    def _schedule_ui_refresh(self):
        """Schedule periodic UI refresh for responsive interactions."""
        self._redraw()
        self.root.after(500, self._schedule_ui_refresh)  # 2 FPS refresh for UI responsiveness
    
    def _redraw(self):
        """Redraw the entire UI."""
        # Clear canvas
        self.canvas.delete("all")
        self.cards.clear()
        
        if not self.processes:
            self._draw_empty_state()
            return
        
        # Draw based on current view
        if self.current_view == ViewMode.FLIP3D:
            self._draw_flip3d_view()
        elif self.current_view == ViewMode.STAGE:
            self._draw_stage_view()
        else:
            self._draw_list_view()
        
        # Draw UI overlay (view mode indicator, stats)
        self._draw_ui_overlay()
    
    def _draw_empty_state(self):
        """Draw empty state message."""
        self.canvas.create_text(
            self.screen_width / 2,
            self.screen_height / 2,
            text="No processes found\nPress R to refresh",
            font=("Segoe UI", 24),
            fill="#8890b0",
            justify=tk.CENTER
        )
    
    def _draw_flip3d_view(self):
        """Draw the 3D carousel view."""
        center_x = self.screen_width / 2
        center_y = self.screen_height / 2
        
        card_width = 280
        card_height = 200
        
        for i, process in enumerate(self.processes):
            diff = i - self.selected_index
            is_selected = (i == self.selected_index)
            
            # Calculate 3D-like positioning
            angle = diff * 15
            translate_x = diff * 300
            # Scale based on distance (simulating z-depth)
            scale = max(0.3, 1 - abs(diff) * 0.2)
            opacity = max(0.3, 1 - abs(diff) * 0.3)
            
            # Only show nearby cards (within 3 positions)
            if abs(diff) > 3:
                continue
            
            x = center_x + translate_x
            y = center_y
            
            card = ProcessCard(
                self.canvas, process,
                x, y,
                card_width, card_height,
                is_selected,
                self.settings.show_memory_on_thumbnails
            )
            card.draw(scale=scale, opacity=opacity, rotation=angle)
            self.cards.append(card)
        
        # Draw navigation arrows
        self._draw_nav_arrows(center_x, center_y)
    
    def _draw_stage_view(self):
        """Draw the Stage Manager view."""
        sidebar_width = 200
        card_width = 160
        card_height = 100
        padding = 20
        gap = 15
        
        # Draw sidebar thumbnails (non-selected processes)
        sidebar_x = padding + card_width / 2
        y_offset = padding + card_height / 2
        
        for i, process in enumerate(self.processes):
            if i == self.selected_index:
                continue
            
            y = y_offset
            if y + card_height / 2 > self.screen_height - padding:
                break
            
            card = ProcessCard(
                self.canvas, process,
                sidebar_x, y,
                card_width, card_height,
                False,
                self.settings.show_memory_on_thumbnails
            )
            card.draw(scale=0.9)
            self.cards.append(card)
            
            y_offset += card_height + gap
        
        # Draw featured (selected) process
        if self.selected_index < len(self.processes):
            featured = self.processes[self.selected_index]
            featured_width = 500
            featured_height = 350
            featured_x = sidebar_width + padding + (self.screen_width - sidebar_width - 2*padding) / 2
            featured_y = self.screen_height / 2
            
            card = ProcessCard(
                self.canvas, featured,
                featured_x, featured_y,
                featured_width, featured_height,
                True,
                True
            )
            card.draw(scale=1.0)
            self.cards.append(card)
    
    def _draw_list_view(self):
        """Draw the grid/list view."""
        padding = 40
        card_width = 220
        card_height = 160
        gap = 20
        
        cols = max(1, (self.screen_width - 2*padding) // (card_width + gap))
        
        for i, process in enumerate(self.processes):
            col = i % cols
            row = i // cols
            
            x = padding + card_width/2 + col * (card_width + gap)
            y = padding + card_height/2 + row * (card_height + gap)
            
            # Skip if off screen
            if y - card_height/2 > self.screen_height:
                break
            
            is_selected = (i == self.selected_index)
            
            card = ProcessCard(
                self.canvas, process,
                x, y,
                card_width, card_height,
                is_selected,
                self.settings.show_memory_on_thumbnails
            )
            card.draw(scale=1.0)
            self.cards.append(card)
    
    def _draw_nav_arrows(self, center_x: float, center_y: float):
        """Draw navigation arrows for carousel."""
        arrow_y = self.screen_height - 80
        arrow_size = 30
        
        # Left arrow
        left_points = [
            center_x - 80 - arrow_size, arrow_y,
            center_x - 80, arrow_y - arrow_size,
            center_x - 80, arrow_y + arrow_size
        ]
        self.canvas.create_polygon(left_points, fill="#3a4070", outline="#4dd4e8")
        
        # Right arrow
        right_points = [
            center_x + 80 + arrow_size, arrow_y,
            center_x + 80, arrow_y - arrow_size,
            center_x + 80, arrow_y + arrow_size
        ]
        self.canvas.create_polygon(right_points, fill="#3a4070", outline="#4dd4e8")
    
    def _draw_ui_overlay(self):
        """Draw UI overlay elements."""
        # View mode indicator
        view_names = {
            ViewMode.FLIP3D: "🔄 3D Flip (1)",
            ViewMode.STAGE: "📱 Stage (2)",
            ViewMode.LIST: "📋 List (3)"
        }
        
        y = 30
        for view, name in view_names.items():
            color = "#4dd4e8" if view == self.current_view else "#5a6090"
            self.canvas.create_text(
                self.screen_width - 120, y,
                text=name,
                font=("Segoe UI", 12),
                fill=color,
                anchor="e"
            )
            y += 25
        
        # System stats
        stats = self.monitor.get_system_stats()
        stats_text = f"📊 {stats['total_processes']} processes | {stats['total_memory']:.0f} MB | CPU: {stats['cpu_percent']:.1f}%"
        self.canvas.create_text(
            20, self.screen_height - 30,
            text=stats_text,
            font=("Consolas", 11),
            fill="#8890b0",
            anchor="w"
        )
        
        # Help text
        help_text = "← → Navigate | Enter Select | K Kill | R Refresh | 1-3 Views | ESC Exit"
        self.canvas.create_text(
            self.screen_width / 2, self.screen_height - 30,
            text=help_text,
            font=("Segoe UI", 10),
            fill="#5a6090"
        )
        
        # Process counter
        if self.processes:
            counter_text = f"{self.selected_index + 1} / {len(self.processes)}"
            self.canvas.create_text(
                self.screen_width - 20, self.screen_height - 30,
                text=counter_text,
                font=("Consolas", 12, "bold"),
                fill="#4dd4e8",
                anchor="e"
            )
    
    def _show_notification(self, message: str):
        """Show a temporary notification."""
        # Create notification rectangle
        notif_width = 300
        notif_height = 60
        x = self.screen_width / 2
        y = 60
        
        rect = self.canvas.create_rectangle(
            x - notif_width/2, y - notif_height/2,
            x + notif_width/2, y + notif_height/2,
            fill="#1a1f3a",
            outline="#4dd4e8",
            width=2
        )
        
        text = self.canvas.create_text(
            x, y,
            text=message,
            font=("Segoe UI", 12),
            fill="white",
            justify=tk.CENTER
        )
        
        # Remove after 2 seconds
        def remove_notification():
            try:
                self.canvas.delete(rect)
                self.canvas.delete(text)
            except tk.TclError:
                pass
        
        self.root.after(2000, remove_notification)
    
    def run(self):
        """Start the application main loop."""
        print("Window Flow Manager - Python Edition")
        print("=====================================")
        print("Press ESC or Q to exit")
        print("Use arrow keys or mouse wheel to navigate")
        print("Press 1, 2, 3 to switch views")
        print("Press K to kill selected process")
        print("Press R to refresh processes")
        print("")
        
        self.root.mainloop()


def main():
    """Main entry point."""
    try:
        app = WindowFlowManager()
        app.run()
    except KeyboardInterrupt:
        print("\nExiting...")
        sys.exit(0)
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
