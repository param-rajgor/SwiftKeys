import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CharState = 'pending' | 'correct' | 'error' | 'corrected'

export interface CharModel {
  char: string
  state: CharState
  typedChar?: string
}

export interface SessionResult {
  id: string
  date: string
  wpm: number
  accuracy: number
  tier: number
  errorCount: number
}

interface GameState {
  // Session State
  phase: 'idle' | 'active' | 'finished'
  chars: CharModel[]
  cursor: number
  elapsedMs: number
  tierAdjustment?: 'up' | 'down' | 'hold'
  usedPassages: Record<number, string[]>
  hasSelectedMode: boolean
  isFetchingPassage: boolean
  
  // Live Metrics
  wpm: number
  accuracy: number
  errorCount: number
  wpmHistory: number[]

  // Persistence / Profile
  tier: 1 | 2 | 3 | 4 | 5 | 6
  sessionHistory: SessionResult[]
  theme: 'light' | 'dark'

  // Actions
  setMode: (tier: 1 | 2 | 3 | 4 | 5 | 6) => void
  loadPassage: () => Promise<void>
  appendPassage: () => Promise<void>
  handleKeydown: (key: string) => void
  updateMetrics: (deltaMs: number) => void
  startSession: () => void
  endSession: () => void
  advanceTier: () => void
  resetHistory: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      phase: 'idle',
      chars: [],
      cursor: 0,
      elapsedMs: 0,
      hasSelectedMode: false,
      isFetchingPassage: false,

      wpm: 0,
      accuracy: 100,
      errorCount: 0,
      wpmHistory: [],

      tier: 1,
      sessionHistory: [],
      theme: 'light',
      usedPassages: {},

      setMode: (tier: 1 | 2 | 3 | 4 | 5 | 6) => {
        set({ tier, hasSelectedMode: true, phase: 'idle' })
        get().loadPassage()
      },

      loadPassage: async () => {
        try {
          const tier = get().tier
          set({ isFetchingPassage: true })
          const res = await fetch(`/data/passages-tier-${tier}.json`)
          const passages: any[] = await res.json()
          
          let used = get().usedPassages[tier] || []
          let available = passages.filter(p => !used.includes(p.id))
          
          if (available.length === 0) {
            used = []
            available = passages
          }
          
          const sample = available[Math.floor(Math.random() * available.length)]
          const newUsed = { ...get().usedPassages, [tier]: [...used, sample.id] }
          
          const text = sample.text
          const chars = text.split('').map((char: string) => ({ char, state: 'pending' as CharState }))
          set({ chars, cursor: 0, phase: 'idle', elapsedMs: 0, wpm: 0, accuracy: 100, errorCount: 0, usedPassages: newUsed, tierAdjustment: undefined, isFetchingPassage: false })
        } catch (err) {
          console.error("Failed to load passage:", err)
          set({ isFetchingPassage: false })
        }
      },

      appendPassage: async () => {
        try {
          const state = get()
          const tier = state.tier
          set({ isFetchingPassage: true })
          const res = await fetch(`/data/passages-tier-${tier}.json`)
          const passages: any[] = await res.json()
          
          let used = state.usedPassages[tier] || []
          let available = passages.filter(p => !used.includes(p.id))
          
          if (available.length === 0) {
            used = []
            available = passages
          }
          
          const sample = available[Math.floor(Math.random() * available.length)]
          const newUsed = { ...state.usedPassages, [tier]: [...used, sample.id] }
          
          const text = sample.text
          // prepend a space if we are appending to existing chars
          const charsToAppend = (' ' + text).split('').map((char: string) => ({ char, state: 'pending' as CharState }))
          set({ chars: [...state.chars, ...charsToAppend], usedPassages: newUsed, isFetchingPassage: false })
        } catch (err) {
          console.error("Failed to append passage:", err)
          set({ isFetchingPassage: false })
        }
      },

      updateMetrics: (deltaMs) => set((state) => {
        if (state.phase !== 'active') return state
        const correctCount = state.chars.filter(c => c.state === 'correct').length
        const errorCount = state.chars.filter(c => c.state === 'error').length
        const typedCount = state.chars.filter(c => c.state !== 'pending').length
        
        const newElapsed = Math.min(state.elapsedMs + deltaMs, 60000)
        const minutes = Math.max(newElapsed, 100) / 60000
        const wpm = correctCount > 0 ? Math.round((correctCount / 5) / minutes) : 0
        const accuracy = typedCount > 0 ? Math.round((correctCount / typedCount) * 100) : 100
        
        const newWpmHistory = [...state.wpmHistory]
        if (Math.floor(newElapsed / 10000) > newWpmHistory.length) {
          newWpmHistory.push(wpm)
        }
        
        let phase: GameState['phase'] = state.phase
        let tierAdjustment = state.tierAdjustment

        if (newElapsed >= 60000) {
          phase = 'finished'
          
          // Calculate Tier Progression based on current tier thresholds
          const thresholds: Record<number, { w: number, a: number }> = {
            1: { w: 0, a: 0 },
            2: { w: 30, a: 80 },
            3: { w: 45, a: 85 },
            4: { w: 60, a: 88 },
            5: { w: 80, a: 90 },
            6: { w: 100, a: 93 }
          }
          
          const nextTier = Math.min(state.tier + 1, 6)
          const target = thresholds[nextTier]
          const currentTr = thresholds[state.tier]

          if (wpm >= target.w && accuracy >= target.a) {
            tierAdjustment = 'up'
          } else if (accuracy < currentTr.a - 10) {
            tierAdjustment = 'down'
          } else {
            tierAdjustment = 'hold'
          }
        }
        
        return { wpm, accuracy, errorCount, elapsedMs: newElapsed, phase, tierAdjustment, wpmHistory: newWpmHistory }
      }),

      handleKeydown: (key) => {
        set((state) => {
          if (!state.hasSelectedMode || state.phase === 'finished') return state

          const newChars = [...state.chars]
          let newCursor = state.cursor
        let newPhase: GameState['phase'] = state.phase

        if (state.phase === 'idle') {
          newPhase = 'active'
        }

        if (key === 'Backspace') {
          if (newCursor > 0) {
            newCursor--
            newChars[newCursor] = { ...newChars[newCursor], state: 'pending', typedChar: undefined }
          }
        } else if (key.length === 1) {
          if (newCursor < newChars.length) {
            const expected = newChars[newCursor].char
            newChars[newCursor] = {
              ...newChars[newCursor],
              state: expected === key ? 'correct' : 'error',
              typedChar: key
            }
            newCursor++
          }

          if (newCursor === newChars.length) {
            // we will let the timer end the game, not the EOF
          }
        }

        return { chars: newChars, cursor: newCursor, phase: newPhase }
      });

      const stateAfterKey = get();
      if (stateAfterKey.phase === 'active' && stateAfterKey.cursor >= stateAfterKey.chars.length - 20) {
        if (!stateAfterKey.isFetchingPassage && stateAfterKey.elapsedMs < 60000) {
          get().appendPassage();
        }
      }
    },
      startSession: () => set({ phase: 'active', elapsedMs: 0, cursor: 0, wpm: 0, accuracy: 100, errorCount: 0, tierAdjustment: undefined, wpmHistory: [] }),
      endSession: () => set({ phase: 'finished' }),
      advanceTier: () => set((state) => {
        if (state.tierAdjustment === 'up' && state.tier < 6) return { tier: (state.tier + 1) as GameState['tier'] }
        if (state.tierAdjustment === 'down' && state.tier > 1) return { tier: (state.tier - 1) as GameState['tier'] }
        return state
      }),
      resetHistory: () => set({ sessionHistory: [], usedPassages: {} }),
    }),
    {
      name: 'swiftkeys_data',
      partialize: (state) => ({ tier: state.tier, sessionHistory: state.sessionHistory, theme: state.theme, usedPassages: state.usedPassages }),
      version: 1,
    }
  )
)
