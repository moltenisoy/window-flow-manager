"""
Process information types and data classes for Window Flow Manager.
"""

from dataclasses import dataclass, field
from enum import Enum
import time


class ProcessType(Enum):
    """Type of process/window."""
    APP = "app"
    WEB = "web"
    DOCUMENT = "document"
    SYSTEM = "system"


class ViewMode(Enum):
    """Available view modes for the application."""
    FLIP3D = "flip3d"
    STAGE = "stage"
    LIST = "list"


class CarouselStyle(Enum):
    """Carousel animation styles."""
    DEFAULT = "default"
    DIAGONAL = "diagonal"
    PERSPECTIVE45 = "perspective45"
    PSEUDO3D = "pseudo3d"


class ThumbnailSize(Enum):
    """Thumbnail size options."""
    SMALL = "small"
    MEDIUM = "medium"
    LARGE = "large"
    XLARGE = "xlarge"


@dataclass
class ProcessInfo:
    """Information about a running process."""
    pid: int
    name: str
    title: str
    memory_mb: float
    process_type: ProcessType = ProcessType.APP
    timestamp: float = field(default_factory=time.time)
    icon: str = "📱"
    cpu_percent: float = 0.0
    status: str = "running"
    
    @property
    def id(self) -> str:
        """Unique identifier for the process."""
        return f"proc-{self.pid}"


@dataclass
class AppSettings:
    """Application settings."""
    default_view: ViewMode = ViewMode.FLIP3D
    carousel_style: CarouselStyle = CarouselStyle.DEFAULT
    animation_speed: float = 1.0
    keyboard_shortcuts: bool = True
    blur_strength: int = 12
    thumbnail_size: ThumbnailSize = ThumbnailSize.MEDIUM
    show_memory_on_thumbnails: bool = True
    uniform_aspect_ratio: bool = True
    process_blacklist: list = field(default_factory=list)
    dim_background: bool = True
    background_opacity: float = 0.55
    carousel_spacing: int = 320
    depth_decay: float = 0.18
    zoom_boost: float = 0.18
