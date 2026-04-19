import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore'

export function Canvas() {
  const { chars, cursor, loadPassage, phase } = useGameStore()
  const cursorRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (cursorRef.current && phase === 'active') {
      cursorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [cursor, phase])

  useEffect(() => {
    if (phase === 'idle' && chars.length === 0) {
      loadPassage()
    }
  }, [phase, chars.length, loadPassage])

  return (
    <div className="font-mono text-3xl md:text-3xl text-faint leading-relaxed font-medium break-words relative w-full min-h-[240px] text-justify overflow-hidden" style={{ wordSpacing: '-0.05em' }}>
      {chars.map((charObj, index) => {
        let stateClass = 'char-pending'
        if (charObj.state === 'correct') stateClass = 'char-correct'
        if (charObj.state === 'error') stateClass = 'char-error'

        const isCursor = index === cursor && phase !== 'finished'
        const displayChar = charObj.state === 'error' && charObj.typedChar ? charObj.typedChar : charObj.char
        
        return (
          <span 
            key={index} 
            ref={isCursor ? cursorRef : null}
            className={`transition-colors duration-75 ${stateClass} ${isCursor ? 'char-cursor' : ''} ${index < cursor ? 'opacity-40' : ''}`}
          >
            {displayChar}
          </span>
        )
      })}
      
      {/* Handle cursor past the end of the text */}
      {cursor === chars.length && chars.length > 0 && phase !== 'finished' && (
         <span ref={cursorRef} className="char-cursor transition-colors duration-75">&nbsp;</span>
      )}
    </div>
  )
}
