import { ProcessInfo } from '@/lib/types'
import { useEffect, useState } from 'react'
import { Calculator, CloudSun, MusicNote, ListChecks } from '@phosphor-icons/react'

interface WindowContentProps {
  process: ProcessInfo
  scale?: number
  interactive?: boolean
}

export function WindowContent({ process, scale = 1, interactive = false }: WindowContentProps) {
  const [time, setTime] = useState(new Date())
  const [calcDisplay, setCalcDisplay] = useState('0')
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Review code', done: true },
    { id: 2, text: 'Write documentation', done: false },
    { id: 3, text: 'Team meeting at 3PM', done: false }
  ])

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const containerStyle: React.CSSProperties = {
    width: `${100 / scale}%`,
    height: `${100 / scale}%`,
    transform: `scale(${scale})`,
    transformOrigin: 'top left'
  }

  if (process.url.startsWith('http')) {
    return (
      <div className="w-full h-full overflow-hidden" style={{ backgroundColor: process.color || '#1a1f3a' }}>
        <div style={containerStyle} className="flex flex-col items-center justify-center p-6 text-center">
          <div className="text-6xl mb-4">{process.icon}</div>
          <h2 className="text-2xl font-semibold text-white mb-2">{process.title}</h2>
          <p className="text-white/60 text-sm font-mono">{process.url}</p>
          <div className="mt-6 w-full max-w-md h-32 bg-white/5 rounded-lg backdrop-blur-sm border border-white/10 flex items-center justify-center">
            <span className="text-white/40 text-xs">Live web content</span>
          </div>
        </div>
      </div>
    )
  }

  if (process.url === 'calculator') {
    return (
      <div 
        className="w-full h-full overflow-hidden flex"
        style={{ backgroundColor: process.color || '#2196F3' }}
      >
        <div style={containerStyle} className="flex flex-col p-6">
          <div className="flex items-center gap-3 mb-6">
            <Calculator size={32} weight="duotone" className="text-white" />
            <h2 className="text-2xl font-bold text-white">Calculator</h2>
          </div>
          
          <div className="flex-1 flex flex-col gap-4">
            <div className="bg-white/20 rounded-xl p-6 backdrop-blur-sm">
              <div className="text-right text-4xl font-bold text-white font-mono">
                {calcDisplay}
              </div>
            </div>
            
            <div className="grid grid-cols-4 gap-3 flex-1">
              {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'].map((btn) => (
                <button
                  key={btn}
                  className="bg-white/30 hover:bg-white/40 active:bg-white/50 rounded-xl text-white text-xl font-semibold transition-all backdrop-blur-sm"
                  style={{ pointerEvents: interactive ? 'auto' : 'none' }}
                  onClick={() => {
                    if (!interactive) return
                    if (btn === '=') {
                      try {
                        setCalcDisplay(eval(calcDisplay).toString())
                      } catch {
                        setCalcDisplay('Error')
                      }
                    } else {
                      setCalcDisplay(calcDisplay === '0' ? btn : calcDisplay + btn)
                    }
                  }}
                >
                  {btn}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (process.url === 'weather') {
    return (
      <div 
        className="w-full h-full overflow-hidden flex"
        style={{ 
          backgroundColor: process.color || '#03A9F4',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <div style={containerStyle} className="flex flex-col p-8">
          <div className="flex items-center gap-3 mb-8">
            <CloudSun size={36} weight="duotone" className="text-white" />
            <h2 className="text-2xl font-bold text-white">Weather</h2>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="text-8xl mb-4">☀️</div>
            <div className="text-7xl font-bold text-white mb-2">72°</div>
            <div className="text-xl text-white/90 mb-6">Sunny</div>
            <div className="text-white/70 text-lg">San Francisco, CA</div>
            
            <div className="mt-8 flex gap-6">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
                <div key={day} className="flex flex-col items-center gap-2 bg-white/20 rounded-xl p-4 backdrop-blur-sm">
                  <div className="text-white/80 text-sm font-medium">{day}</div>
                  <div className="text-2xl">{i === 0 ? '☀️' : i === 1 ? '⛅' : i === 2 ? '🌤️' : i === 3 ? '🌧️' : '⛈️'}</div>
                  <div className="text-white font-semibold">{72 - i * 2}°</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (process.url === 'tasks') {
    return (
      <div 
        className="w-full h-full overflow-hidden flex"
        style={{ backgroundColor: process.color || '#4CAF50' }}
      >
        <div style={containerStyle} className="flex flex-col p-6">
          <div className="flex items-center gap-3 mb-6">
            <ListChecks size={32} weight="duotone" className="text-white" />
            <h2 className="text-2xl font-bold text-white">Tasks</h2>
          </div>
          
          <div className="flex-1 overflow-auto space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white/20 rounded-xl p-4 backdrop-blur-sm flex items-center gap-3 hover:bg-white/30 transition-all cursor-pointer"
                style={{ pointerEvents: interactive ? 'auto' : 'none' }}
                onClick={() => {
                  if (!interactive) return
                  setTasks(tasks.map(t => 
                    t.id === task.id ? { ...t, done: !t.done } : t
                  ))
                }}
              >
                <div className={`w-6 h-6 rounded-lg border-2 border-white flex items-center justify-center ${task.done ? 'bg-white' : 'bg-transparent'}`}>
                  {task.done && <span className="text-green-600 font-bold text-sm">✓</span>}
                </div>
                <span className={`text-white text-lg ${task.done ? 'line-through opacity-60' : ''}`}>
                  {task.text}
                </span>
              </div>
            ))}
            
            <button className="w-full bg-white/30 hover:bg-white/40 rounded-xl p-4 backdrop-blur-sm text-white text-lg font-medium transition-all" style={{ pointerEvents: interactive ? 'auto' : 'none' }}>
              + Add Task
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (process.url === 'music') {
    return (
      <div 
        className="w-full h-full overflow-hidden flex"
        style={{ 
          backgroundColor: process.color || '#9C27B0',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <div style={containerStyle} className="flex flex-col p-6">
          <div className="flex items-center gap-3 mb-6">
            <MusicNote size={32} weight="duotone" className="text-white" />
            <h2 className="text-2xl font-bold text-white">Music Player</h2>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-64 h-64 bg-white/20 rounded-3xl mb-6 backdrop-blur-sm flex items-center justify-center">
              <div className="text-8xl">🎵</div>
            </div>
            
            <h3 className="text-2xl font-bold text-white mb-2">Midnight Dreams</h3>
            <p className="text-white/70 text-lg mb-8">The Synthwave Collection</p>
            
            <div className="w-full max-w-md">
              <div className="w-full h-2 bg-white/20 rounded-full mb-4">
                <div className="w-1/3 h-full bg-white rounded-full"></div>
              </div>
              
              <div className="flex justify-between text-white/60 text-sm mb-6">
                <span>1:24</span>
                <span>3:45</span>
              </div>
              
              <div className="flex items-center justify-center gap-6">
                <button className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-all" style={{ pointerEvents: interactive ? 'auto' : 'none' }}>
                  ⏮️
                </button>
                <button className="w-16 h-16 rounded-full bg-white backdrop-blur-sm flex items-center justify-center text-purple-600 text-2xl hover:scale-105 transition-all" style={{ pointerEvents: interactive ? 'auto' : 'none' }}>
                  ▶️
                </button>
                <button className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-all" style={{ pointerEvents: interactive ? 'auto' : 'none' }}>
                  ⏭️
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (process.url === 'notes') {
    return (
      <div 
        className="w-full h-full overflow-hidden flex"
        style={{ backgroundColor: process.color || '#FFC107' }}
      >
        <div style={containerStyle} className="flex flex-col p-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">{process.icon}</span>
            <h2 className="text-2xl font-bold text-white">Notes</h2>
          </div>
          
          <div className="flex-1 bg-white/90 rounded-xl p-6 overflow-auto backdrop-blur-sm">
            <textarea
              className="w-full h-full bg-transparent text-gray-800 text-lg resize-none outline-none font-sans leading-relaxed"
              defaultValue={process.content || 'Start typing your notes here...'}
              placeholder="Start typing your notes here..."
              style={{ pointerEvents: interactive ? 'auto' : 'none' }}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="w-full h-full overflow-hidden flex"
      style={{ backgroundColor: process.color || '#1a1f3a' }}
    >
      <div style={containerStyle} className="flex flex-col items-center justify-center p-8">
        <div className="text-7xl mb-4">{process.icon}</div>
        <h2 className="text-3xl font-bold text-white mb-2">{process.title}</h2>
        <p className="text-white/60">{process.url}</p>
      </div>
    </div>
  )
}
