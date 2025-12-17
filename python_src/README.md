# Window Flow Manager - Python Edition

A transparent overlay application that displays and manages real running OS processes with a beautiful, floating thumbnail interface.

## Features

- **Real Process Monitoring**: Lists actual running processes using `psutil`
- **Transparent Overlay**: No background window - only floating process thumbnails
- **Focused Immersion**: Optional background dimming to spotlight cards
- **Card Controls**: In-card close button and RAM usage bar on every card
- **Multiple View Modes**:
  - **3D Flip Carousel**: Navigate through processes with a 3D carousel effect
  - **Stage Manager**: macOS-style layout with featured window and sidebar
  - **List/Grid View**: Traditional grid layout of all processes
- **Keyboard Navigation**: Full keyboard support with shortcuts
- **Process Management**: View process details and kill processes
- **Live Updates**: Automatic refresh of process information

## Requirements

- Python 3.8 or higher
- `psutil` library for process monitoring
- `tkinter` (usually included with Python)
- `Pillow` (optional, for enhanced visuals)

## Installation

1. Navigate to the `python_src` directory:
   ```bash
   cd python_src
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

Run the application:
```bash
python main.py
```

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `←` / `↑` | Select previous process |
| `→` / `↓` | Select next process |
| `Enter` | Show selected process info |
| `Escape` / `Q` | Exit application |
| `1` | Switch to 3D Flip view |
| `2` | Switch to Stage Manager view |
| `3` | Switch to List view |
| `K` | Kill selected process |
| `R` | Refresh process list |
| `Z` / `X` | Decrease / increase carousel spacing |
| `C` / `V` | Decrease / increase 3D depth & zoom |
| `B` | Toggle background dimming |
| Click `✕` | Close the process on a card |

### Mouse Controls

- **Mouse Wheel**: Navigate through processes
- **Right Click**: Exit application

## Architecture

```
python_src/
├── main.py           # Main application and UI
├── process_monitor.py # Real OS process monitoring with psutil
├── types_def.py      # Type definitions and data classes
├── requirements.txt  # Python dependencies
└── README.md         # This file
```

## View Modes

### 3D Flip Carousel (Default)
Displays processes in a 3D carousel arrangement. The selected process appears in the center, larger, with surrounding processes fading into the background with perspective effects.

### Stage Manager
Mimics macOS Stage Manager with a large featured window showing the selected process and a sidebar of thumbnail previews for other processes.

### List View
Shows all processes in a responsive grid layout, perfect for getting an overview of all running applications.

## Transparency Note

The application uses platform-specific transparency features:
- **Windows**: Uses native transparency color keying
- **Linux/X11**: Requires a compositing window manager (like Compiz, KWin, or Mutter)

If transparency doesn't work on your system, the overlay will still function but with a semi-transparent dark background.

## Comparison with Original

This Python port replicates the core functionality of the original TypeScript/React/Electron application:

| Feature | Original (TS/React) | Python Port |
|---------|---------------------|-------------|
| Real processes | ❌ (Simulated) | ✅ (Real via psutil) |
| 3D Carousel | ✅ | ✅ |
| Stage Manager | ✅ | ✅ |
| List View | ✅ | ✅ |
| Keyboard Nav | ✅ | ✅ |
| Transparent Overlay | ✅ (Electron) | ✅ (Tkinter) |
| Process Kill | ❌ (Simulated) | ✅ (Real) |
| Auto Refresh | ✅ | ✅ |
| Settings Dialog | ✅ | ⚠️ (Simplified) |
| Sidebar | ✅ | ⚠️ (In Stage view) |
| Dock | ✅ | ❌ (Not implemented) |

## License

Same license as the parent project.
