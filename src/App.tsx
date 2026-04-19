import { useEffect } from 'react'
import { useGameStore } from './store/gameStore'
import { Canvas } from './components/Canvas'
import { ResultsOverlay } from './components/ResultsOverlay'
import { TierIndicator } from './components/TierIndicator'

export function App() {
  const { phase, elapsedMs, wpm, accuracy, hasSelectedMode, setMode } = useGameStore()

  useEffect(() => {
    let interval: number
    if (phase === 'active') {
      interval = window.setInterval(() => {
        useGameStore.getState().updateMetrics(1000)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [phase])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (['Escape', 'Tab', 'Enter', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return
      if (e.key === ' ' || e.key === 'Backspace') e.preventDefault()
      
      const store = useGameStore.getState()
      if (!store.hasSelectedMode) return

      store.handleKeydown(e.key)
      if (store.phase === 'active') {
        store.updateMetrics(0)
      }
    }
    
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const timeLeft = Math.max(0, 60 - Math.floor(elapsedMs / 1000))
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const timeDisplay = `${minutes}:${seconds.toString().padStart(2, '0')}`

  const isActive = phase === 'active'

  let timerBoxClass = ''
  let timerTextClass = isActive ? 'text-parchment' : 'text-obsidian'
  if (isActive) {
    if (timeLeft <= 5) {
      timerBoxClass = 'bg-swift-red animate-[pulse_500ms_ease-in-out_infinite]'
      timerTextClass = 'text-white'
    } else if (timeLeft <= 10) {
      timerBoxClass = 'border border-gold animate-[pulse_200ms_ease-in-out_infinite] bg-obsidian'
      timerTextClass = 'text-white'
    } else {
      timerBoxClass = 'bg-obsidian'
      timerTextClass = 'text-white'
    }
  }

  return (
    <div className={`w-full min-h-screen py-12 px-6 flex justify-center transition-colors duration-300 ${isActive ? 'bg-obsidian text-parchment' : 'bg-parchment text-obsidian'}`}>
      <div className="w-full max-w-[1200px] flex flex-col md:flex-row gap-8 justify-center">
        
        {/* Main Typing Canvas */}
        <div className="flex-1 max-w-[720px] order-2 md:order-1 transition-all duration-300">
          <header className={`mb-16 transition-opacity ${isActive ? 'opacity-0' : 'opacity-100'}`}>
            <h1 className="text-[72px] leading-none font-display tracking-wide uppercase text-swift-red">
              SwiftKeys
            </h1>
          </header>

          <main className="relative isolate min-h-[240px]">
            <div className="max-w-[720px]">
              {!hasSelectedMode && phase === 'idle' ? (
                <div className="flex flex-col items-center justify-center p-8 bg-parchment-2 border border-parchment-3 space-y-6 min-h-[240px]">
                   <h2 className="text-4xl font-display text-obsidian tracking-wide uppercase">Select Difficulty</h2>
                   <div className="flex gap-4 mt-4 w-full">
                     <button onClick={() => setMode(1)} className="flex-1 py-4 bg-obsidian text-parchment font-mono tracking-widest uppercase hover:bg-mid transition-colors text-sm">Simple</button>
                     <button onClick={() => setMode(3)} className="flex-1 py-4 bg-obsidian text-parchment font-mono tracking-widest uppercase hover:bg-mid transition-colors text-sm">Medium</button>
                     <button onClick={() => setMode(5)} className="flex-1 py-4 bg-obsidian text-parchment font-mono tracking-widest uppercase hover:bg-mid transition-colors text-sm">Hard</button>
                   </div>
                </div>
              ) : (
                <Canvas />
              )}
            </div>
            
            {/* Dark texture overlay - 3% opacity per specs, only when active */}
            {isActive && (
              <div 
                className="absolute inset-0 pointer-events-none opacity-[0.03]" 
              style={{
                backgroundImage: `linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)`,
                backgroundSize: '24px 24px'
              }}
            />
            )}
          </main>
        </div>

        {/* Metrics Panel */}
        <aside className="w-full md:w-[160px] flex flex-col gap-6 order-1 md:order-2 md:mt-32">
          <div className={`transition-opacity ${isActive ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}>
            <TierIndicator />
          </div>
          
          <div className={`${timerBoxClass} px-4 py-2 transition-colors duration-200 w-fit md:w-full`}>
            <div className={`text-[48px] font-display leading-none ${timerTextClass}`}>{timeDisplay}</div>
            <div className={`text-[10px] font-mono tracking-[0.15em] uppercase ${isActive ? 'text-parchment-3' : 'text-faint'}`}>Timer</div>
          </div>
          <div>
            <div className={`text-[28px] font-display leading-none ${isActive ? 'text-ember' : 'text-obsidian'}`}>{wpm}</div>
            <div className={`text-[10px] font-mono tracking-[0.15em] uppercase ${isActive ? 'text-parchment-3' : 'text-faint'}`}>WPM · Live</div>
          </div>
          <div>
            <div className={`text-[28px] font-display leading-none ${accuracy >= 85 ? 'text-correct' : 'text-error'} ${!isActive && accuracy === 100 && 'text-obsidian'}`}>{accuracy}%</div>
            <div className={`text-[10px] font-mono tracking-[0.15em] uppercase ${isActive ? 'text-parchment-3' : 'text-faint'}`}>Accuracy</div>
          </div>
        </aside>

      </div>
      <ResultsOverlay />
    </div>
  )
}
