import { useGameStore } from '../store/gameStore'

const TIERS = [
  { level: 1, label: 'Beginner' },
  { level: 2, label: 'Elementary' },
  { level: 3, label: 'Intermediate' },
  { level: 4, label: 'Advanced' },
  { level: 5, label: 'Expert' },
  { level: 6, label: 'Master' }
]

export function TierIndicator() {
  const { tier } = useGameStore()
  
  return (
    <div className="flex flex-col gap-2 w-full mb-8">
      <div className="flex gap-[2px] h-[32px]">
        {TIERS.map(t => {
          const isActive = tier === t.level
          const isMaster = t.level === 6
          const isPassed = tier > t.level
          
          let bgColor = 'bg-parchment-2'
          let numeralColor = 'text-mid'
          
          if (isActive) {
            bgColor = 'bg-obsidian'
            numeralColor = isMaster ? 'text-gold' : 'text-ember'
          } else if (isPassed) {
            bgColor = 'bg-parchment-3'
            numeralColor = 'text-faint'
          } else if (isMaster) {
            numeralColor = 'text-gold'
          }

          return (
            <div key={t.level} className={`flex-1 flex flex-col items-center justify-center ${bgColor} transition-colors`}>
              <span className={`font-display text-lg leading-none ${numeralColor}`}>
                {t.level}
              </span>
            </div>
          )
        })}
      </div>
      <div className="flex justify-between px-1">
        <span className={`font-mono text-[9px] uppercase tracking-widest ${tier === 1 ? 'text-obsidian' : 'text-faint'}`}>Tier 1</span>
        {tier > 1 && tier < 6 && (
           <span className="font-mono text-[9px] uppercase tracking-widest text-obsidian">{TIERS[tier - 1].label}</span>
        )}
        <span className={`font-mono text-[9px] uppercase tracking-widest ${tier === 6 ? 'text-obsidian' : 'text-gold'}`}>Master</span>
      </div>
    </div>
  )
}
