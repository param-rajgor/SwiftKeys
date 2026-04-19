import { useGameStore } from '../store/gameStore'

export function ResultsOverlay() {
  const { phase, wpm, accuracy, errorCount, chars, loadPassage, tier, tierAdjustment, advanceTier, wpmHistory } = useGameStore()
  
  if (phase !== 'finished') return null

  const wordsTyped = Math.floor(chars.filter(c => c.state !== 'pending').length / 5)

  const errorChars = chars.filter(c => c.state === 'error').map(c => c.char)
  const errorMap = errorChars.reduce((acc, char) => {
    acc[char] = (acc[char] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  const topErrors = Object.entries(errorMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)

  const maxWpm = Math.max(...wpmHistory, 10)
  const sparkPoints = wpmHistory.map((val, i) => {
    const x = wpmHistory.length > 1 ? (i / (wpmHistory.length - 1)) * 100 : 50
    const y = 100 - (val / maxWpm) * 100
    return `${x},${y}`
  }).join(' ')

  const handlePlayAgain = () => {
    loadPassage() 
  }

  const handleNextChallenge = () => {
    advanceTier()
    loadPassage()
  }

  return (
    <div className="fixed inset-0 bg-[#0A0A0A]/95 flex items-center justify-center z-50 animate-in slide-in-from-bottom-8 duration-300">
      <div className="border-t border-swift-red p-8 max-w-[480px] w-full text-center">
        <h2 className="text-[11px] font-mono tracking-[0.15em] text-ember uppercase mb-6">Round Complete</h2>
        
        <div className="text-[72px] font-display text-white leading-none">{wpm}</div>
        <div className="text-sm font-mono text-faint mb-4 uppercase">WPM</div>
        
        <div className={`text-[48px] font-display leading-none mb-4 ${accuracy >= 85 ? 'text-correct' : 'text-error'}`}>
          {accuracy}%
        </div>

        {tierAdjustment && (
          <div className={`mb-8 font-mono text-[11px] tracking-widest uppercase ${
            tierAdjustment === 'up' ? 'text-correct' : tierAdjustment === 'down' ? 'text-error' : 'text-faint'
          }`}>
            {tierAdjustment === 'up' ? '↑ Level Up' : tierAdjustment === 'down' ? '↓ Dropped' : '→ Tier Held'}
          </div>
        )}
        
        <div className="flex justify-center gap-8 text-sm font-ui text-mid mb-8">
          <span>{wordsTyped} words typed</span>
          <span>{errorCount} errors made</span>
          <span>Tier {tier}</span>
        </div>

        {wpmHistory.length > 1 && (
          <div className="mb-6 h-12 w-full max-w-[200px] mx-auto relative opacity-70">
            <div className="absolute -left-8 top-0 text-[9px] font-mono text-faint">{maxWpm} max</div>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
              <polyline points={sparkPoints} fill="none" stroke="currentColor" strokeWidth="2" className="text-swift-red" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        )}

        {topErrors.length > 0 && (
          <div className="mb-12">
            <div className="text-[9px] font-mono tracking-[0.15em] text-faint uppercase mb-3">Top Missed Characters</div>
            <div className="flex gap-4 justify-center">
              {topErrors.map(([char, count]) => (
                <div key={char} className="flex flex-col items-center">
                  <span className="font-mono text-lg text-white bg-error w-8 h-8 flex items-center justify-center -mt-1 shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">{char === ' ' ? '␣' : char}</span>
                  <span className="text-[10px] font-ui text-mid mt-2">{count}x</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <button 
            onClick={handlePlayAgain}
            className="bg-parchment text-obsidian px-5 py-3 font-mono text-[11px] tracking-[0.08em] uppercase hover:bg-parchment-2 transition-colors rounded-none outline-none focus:ring-1 focus:ring-obsidian"
          >
            Play Again
          </button>
          
          {tierAdjustment === 'up' && (
            <button 
              onClick={handleNextChallenge}
              className="bg-transparent border border-parchment text-parchment px-5 py-3 font-mono text-[11px] tracking-[0.08em] uppercase hover:bg-parchment hover:text-obsidian transition-colors rounded-none outline-none focus:ring-1 focus:ring-swift-red"
            >
              Next Challenge
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
