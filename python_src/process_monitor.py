"""
Real OS Process Monitor using psutil.
This module provides functionality to monitor real running processes on the system.
"""

import psutil
from typing import List, Callable, Optional, Set
from types_def import ProcessInfo, ProcessType
import threading
import time


# Icon mapping for common process names
PROCESS_ICONS = {
    "python": "🐍",
    "python3": "🐍",
    "node": "🟢",
    "chrome": "🌐",
    "chromium": "🌐",
    "firefox": "🦊",
    "code": "💻",
    "vscode": "💻",
    "bash": "💻",
    "zsh": "💻",
    "sh": "💻",
    "gnome-terminal": "🖥️",
    "konsole": "🖥️",
    "xterm": "🖥️",
    "nautilus": "📁",
    "explorer": "📁",
    "finder": "📁",
    "spotify": "🎵",
    "vlc": "🎬",
    "discord": "💬",
    "slack": "💬",
    "teams": "💬",
    "zoom": "📹",
    "gimp": "🎨",
    "inkscape": "🎨",
    "blender": "🎮",
    "steam": "🎮",
    "docker": "🐳",
    "systemd": "⚙️",
    "init": "⚙️",
    "kernel": "🔧",
    "nginx": "🌐",
    "apache": "🌐",
    "mysql": "🗃️",
    "postgres": "🗃️",
    "mongod": "🗃️",
    "redis": "🗃️",
    "java": "☕",
    "electron": "⚡",
    "notepad": "📝",
    "gedit": "📝",
    "vim": "📝",
    "nvim": "📝",
    "nano": "📝",
    "emacs": "📝",
    "libreoffice": "📄",
    "word": "📄",
    "excel": "📊",
    "powerpoint": "📊",
    "thunderbird": "📧",
    "outlook": "📧",
    "calculator": "🔢",
    "gnome-calculator": "🔢",
    "kcalc": "🔢",
}

# System processes to categorize
SYSTEM_PROCESSES = {
    "systemd", "init", "kthreadd", "ksoftirqd", "kworker",
    "rcu", "migration", "watchdog", "cpuhp", "idle",
    "kcompactd", "oom_reaper", "writeback", "kblockd",
    "kswapd", "ecryptfs", "crypto", "kintegrityd",
    "bioset", "kdevtmpfs", "khungtaskd", "md", "raid",
    "loop", "acpi", "netns", "irq", "jbd2", "ext4",
    "xfs", "btrfs"
}


def get_process_icon(name: str) -> str:
    """Get an appropriate icon for a process based on its name."""
    name_lower = name.lower()
    
    # Check for exact match
    if name_lower in PROCESS_ICONS:
        return PROCESS_ICONS[name_lower]
    
    # Check for partial match
    for key, icon in PROCESS_ICONS.items():
        if key in name_lower or name_lower in key:
            return icon
    
    # Default icon
    return "📱"


def get_process_type(name: str) -> ProcessType:
    """Determine the type of process based on its name."""
    name_lower = name.lower()
    
    if any(sys_proc in name_lower for sys_proc in SYSTEM_PROCESSES):
        return ProcessType.SYSTEM
    
    if any(browser in name_lower for browser in ["chrome", "firefox", "safari", "edge", "opera", "brave"]):
        return ProcessType.WEB
    
    if any(doc in name_lower for doc in ["libreoffice", "word", "excel", "notepad", "gedit", "vim", "nvim", "emacs"]):
        return ProcessType.DOCUMENT
    
    return ProcessType.APP


class ProcessMonitor:
    """
    Singleton class for monitoring real OS processes.
    Uses psutil to get actual running processes.
    """
    
    _instance: Optional['ProcessMonitor'] = None
    _lock = threading.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
            
        self._processes: List[ProcessInfo] = []
        self._listeners: List[Callable[[List[ProcessInfo]], None]] = []
        self._blacklist: Set[str] = set()
        self._refresh_interval: float = 3.0
        self._running: bool = False
        self._monitor_thread: Optional[threading.Thread] = None
        self._initialized = True
        
        # Initial process fetch
        self.refresh_processes()
    
    @classmethod
    def get_instance(cls) -> 'ProcessMonitor':
        """Get the singleton instance of ProcessMonitor."""
        return cls()
    
    def set_blacklist(self, blacklist: List[str]):
        """Set the process blacklist."""
        self._blacklist = {name.lower() for name in blacklist}
    
    def refresh_processes(self):
        """Refresh the list of running processes from the OS."""
        new_processes: List[ProcessInfo] = []
        
        for proc in psutil.process_iter(['pid', 'name', 'memory_info', 'cpu_percent', 'status']):
            try:
                info = proc.info
                name = info['name'] or "Unknown"
                
                # Skip blacklisted processes
                if name.lower() in self._blacklist:
                    continue
                
                # Skip system processes by default (but keep some visible)
                process_type = get_process_type(name)
                if process_type == ProcessType.SYSTEM:
                    continue
                
                # Get memory in MB
                memory_mb = 0.0
                if info['memory_info']:
                    memory_mb = info['memory_info'].rss / (1024 * 1024)
                
                # Skip processes with very low memory (likely system)
                if memory_mb < 1.0:
                    continue
                
                process_info = ProcessInfo(
                    pid=info['pid'],
                    name=name,
                    title=name,
                    memory_mb=round(memory_mb, 1),
                    process_type=process_type,
                    icon=get_process_icon(name),
                    cpu_percent=info['cpu_percent'] or 0.0,
                    status=info['status'] or "running"
                )
                
                new_processes.append(process_info)
                
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                continue
        
        # Sort by memory usage (descending) to show most relevant first
        new_processes.sort(key=lambda p: p.memory_mb, reverse=True)
        
        # Limit to top 20 processes
        self._processes = new_processes[:20]
        
        # Notify listeners
        self._notify_listeners()
    
    def get_processes(self) -> List[ProcessInfo]:
        """Get the current list of processes."""
        return self._processes.copy()
    
    def get_filtered_processes(self) -> List[ProcessInfo]:
        """Get processes filtered by blacklist."""
        return [p for p in self._processes if p.name.lower() not in self._blacklist]
    
    def subscribe(self, listener: Callable[[List[ProcessInfo]], None]) -> Callable[[], None]:
        """
        Subscribe to process updates.
        Returns an unsubscribe function.
        """
        self._listeners.append(listener)
        
        def unsubscribe():
            if listener in self._listeners:
                self._listeners.remove(listener)
        
        return unsubscribe
    
    def _notify_listeners(self):
        """Notify all listeners of process changes."""
        for listener in self._listeners:
            try:
                listener(self._processes.copy())
            except Exception as e:
                print(f"Error notifying listener: {e}")
    
    def kill_process(self, process_id: str) -> bool:
        """
        Attempt to terminate a process.
        Returns True if successful, False otherwise.
        """
        try:
            # Extract PID from process_id (format: "proc-{pid}")
            pid = int(process_id.replace("proc-", ""))
            proc = psutil.Process(pid)
            proc.terminate()
            
            # Wait a bit and refresh
            time.sleep(0.5)
            self.refresh_processes()
            return True
            
        except (psutil.NoSuchProcess, psutil.AccessDenied, ValueError) as e:
            print(f"Error killing process: {e}")
            return False
    
    def get_system_stats(self) -> dict:
        """Get system statistics."""
        total_memory = sum(p.memory_mb for p in self._processes)
        try:
            cpu_percent = psutil.cpu_percent()
        except Exception:
            cpu_percent = 0.0
        try:
            memory_percent = psutil.virtual_memory().percent
        except Exception:
            memory_percent = 0.0
        
        return {
            'total_processes': len(self._processes),
            'total_memory': round(total_memory, 1),
            'average_memory': round(total_memory / len(self._processes), 1) if self._processes else 0,
            'cpu_percent': cpu_percent,
            'memory_percent': memory_percent
        }
    
    def start_auto_refresh(self, interval: float = 3.0):
        """Start automatic process refresh in background thread."""
        if self._running:
            return
            
        self._refresh_interval = interval
        self._running = True
        
        def refresh_loop():
            while self._running:
                time.sleep(self._refresh_interval)
                if self._running:
                    self.refresh_processes()
        
        self._monitor_thread = threading.Thread(target=refresh_loop, daemon=True)
        self._monitor_thread.start()
    
    def stop_auto_refresh(self):
        """Stop automatic process refresh."""
        self._running = False
        if self._monitor_thread:
            self._monitor_thread.join(timeout=1.0)
            self._monitor_thread = None


# Convenience function for getting the singleton instance
def get_process_monitor() -> ProcessMonitor:
    """Get the singleton ProcessMonitor instance."""
    return ProcessMonitor.get_instance()
