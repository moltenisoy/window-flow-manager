import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface KeyboardShortcut {
  keys: string[]
  description: string
}

const shortcuts: KeyboardShortcut[] = [
  { keys: ['←', '→'], description: 'Navigate processes' },
  { keys: ['Enter'], description: 'Select process' },
  { keys: ['Esc'], description: 'Close dialogs' },
  { keys: ['S'], description: 'Toggle sidebar' },
  { keys: ['?'], description: 'Show shortcuts' },
]

export function KeyboardShortcutsHelper() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        setIsVisible(prev => !prev)
      }
      if (e.key === 'Escape' && isVisible) {
        setIsVisible(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isVisible])

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
            onClick={() => setIsVisible(false)}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 p-6 rounded-2xl border-2 border-accent/30 shadow-2xl"
            style={{
              backdropFilter: 'blur(16px)',
              background: 'oklch(0.18 0.05 250 / 0.95)',
            }}
          >
            <div className="mb-4">
              <h3 className="text-2xl font-bold mb-2">Keyboard Shortcuts</h3>
              <p className="text-sm text-muted-foreground">Navigate faster with these keyboard commands</p>
            </div>

            <div className="space-y-3 min-w-[400px]">
              {shortcuts.map((shortcut, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-lg"
                  style={{
                    background: 'oklch(0.15 0.04 250 / 0.6)',
                  }}
                >
                  <span className="text-sm">{shortcut.description}</span>
                  <div className="flex items-center gap-2">
                    {shortcut.keys.map((key, keyIndex) => (
                      <span key={keyIndex} className="flex items-center gap-1">
                        <kbd
                          className={cn(
                            "px-3 py-1.5 rounded-md font-mono text-xs font-semibold",
                            "border-2 border-accent/50 bg-accent/10 text-accent",
                            "shadow-sm"
                          )}
                        >
                          {key}
                        </kbd>
                        {keyIndex < shortcut.keys.length - 1 && (
                          <span className="text-muted-foreground text-xs">or</span>
                        )}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 text-center text-xs text-muted-foreground">
              Press <kbd className="px-2 py-1 rounded bg-muted font-mono">?</kbd> or{' '}
              <kbd className="px-2 py-1 rounded bg-muted font-mono">Esc</kbd> to close
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
