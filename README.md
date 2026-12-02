# Window Flow Manager

Window Flow Manager is a desktop window/process manager with two implementations:

- **Electron + Vite + React + TypeScript** web/desktop app (`src/`, `electron/`)
- **Python + tkinter transparent overlay** (`python_src/`) that monitors real OS processes with `psutil`

## Features

- 3D Flip carousel, Stage Manager grid, and list views
- Real process monitoring in the Python overlay; process cards in the web app
- Keyboard and mouse-wheel navigation
- Drag, resize, and dock interactions
- Configurable settings (view, blur, auto-hide, blacklist, etc.)
- System statistics and memory usage display

## Prerequisites

- Node.js 18+ and npm (for the web/Electron app)
- Python 3.8+ (for the overlay)
- `psutil` (installed via `python_src/requirements.txt`)

## Getting started (web/Electron app)

```bash
npm install
npm run dev
```

Build the web bundle:

```bash
npm run build
```

Build a Windows installer:

```bash
npm run build:win
```

## Python overlay

```bash
cd python_src
pip install -r requirements.txt
python main.py
```

The overlay runs fullscreen and on top of other windows. Press `Esc` or `Q` to exit.

## Project structure

```
.
├── src/                 # React + TypeScript application
├── electron/            # Electron main process
├── python_src/          # Python/tkinter overlay implementation
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Node scripts and dependencies
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check build and bundle (`tsc -b --noCheck && vite build`) |
| `npm run build:win` | Build and package Windows installer |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |

## License

See `LICENSE`. Spark template resources are licensed under the MIT license (Copyright GitHub, Inc.).