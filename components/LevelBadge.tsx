import { Level } from '@/lib/words'
import { clsx } from 'clsx'

const styles: Record<Level, string> = {
  B1: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  B2: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  C1: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
}

export default function LevelBadge({ level, className }: { level: Level; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border', styles[level], className)}>
      {level}
    </span>
  )
}
