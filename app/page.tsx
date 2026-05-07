'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Gamepad2, Library, Flame, Trophy, Star, Target } from 'lucide-react'
import { useStats, useDueWords } from '@/lib/store'
import { words } from '@/lib/words'

export default function Dashboard() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { streak, learned, totalReviews, highScore, totalGamesPlayed, total } = useStats()
  const due = useDueWords()
  const pct = total > 0 ? Math.round((learned / total) * 100) : 0

  const stats = [
    { icon: Flame,   label: 'Day Streak',    value: streak,        color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
    { icon: Star,    label: 'Words Learned',  value: `${learned}/${total}`, color: 'text-sky-400',    bg: 'bg-sky-500/10 border-sky-500/20' },
    { icon: Target,  label: 'Total Reviews',  value: totalReviews,  color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
    { icon: Trophy,  label: 'Game High Score',value: highScore,     color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20' },
  ]

  const actions = [
    {
      href: '/study',
      icon: BookOpen,
      label: 'Study Now',
      desc: due.length > 0 ? `${due.length} card${due.length !== 1 ? 's' : ''} due for review` : 'All caught up! Great work.',
      gradient: 'from-sky-500 to-blue-600',
      cta: due.length > 0 ? `Review ${due.length} cards` : 'Study anyway',
    },
    {
      href: '/game',
      icon: Gamepad2,
      label: 'Word Blitz',
      desc: totalGamesPlayed > 0 ? `${totalGamesPlayed} game${totalGamesPlayed !== 1 ? 's' : ''} played · High score ${highScore}` : 'Test your vocabulary under pressure',
      gradient: 'from-violet-500 to-purple-600',
      cta: 'Play now',
    },
    {
      href: '/words',
      icon: Library,
      label: 'Word Bank',
      desc: `Browse all ${total} words across B1, B2, and C1 levels`,
      gradient: 'from-amber-500 to-orange-500',
      cta: 'Browse words',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center pt-4 pb-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
          Welcome back 👋
        </h1>
        <p className="text-slate-400 text-base">
          {mounted && due.length > 0
            ? `You have ${due.length} word${due.length !== 1 ? 's' : ''} waiting for review.`
            : "You're all caught up — keep the streak going!"}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className={`card border p-4 flex flex-col gap-2 ${bg}`}>
            <Icon size={18} className={color} />
            <div>
              <div className={`text-xl font-bold ${mounted ? 'text-white' : 'text-slate-600'}`}>
                {mounted ? value : '—'}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="card p-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-semibold text-white">Overall Progress</span>
          <span className="text-sm text-slate-400">{mounted ? pct : 0}% mastered</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-violet-500 rounded-full transition-all duration-700"
            style={{ width: mounted ? `${pct}%` : '0%' }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>0 words</span>
          <span>{total} words</span>
        </div>
      </div>

      {/* Action cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {actions.map(({ href, icon: Icon, label, desc, gradient, cta }) => (
          <Link
            key={href}
            href={href}
            className="card group p-5 flex flex-col gap-4 hover:border-white/15 hover:-translate-y-1 transition-all duration-200"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <Icon size={18} className="text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-white mb-1">{label}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
            <div className={`text-xs font-semibold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
              {cta} →
            </div>
          </Link>
        ))}
      </div>

      {/* Word of the day */}
      <WordOfTheDay />
    </div>
  )
}

function WordOfTheDay() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const todayIndex = new Date().getDate() % words.length
  const w = words[todayIndex]

  const speak = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(w.word)
      u.lang = 'en-US'
      u.rate = 0.85
      window.speechSynthesis.speak(u)
    }
  }

  if (!mounted) return null

  return (
    <div className="card p-5 border-sky-500/20 bg-sky-500/5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-sky-400 uppercase tracking-widest">Word of the Day</span>
        <button onClick={speak} className="text-xs text-slate-500 hover:text-sky-400 transition-colors">
          🔊 Pronounce
        </button>
      </div>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-white mb-0.5">{w.word}</h3>
          <p className="text-xs text-slate-500 mb-2">{w.phonetic} · {w.partOfSpeech}</p>
          <p className="text-sm text-slate-300 leading-relaxed">{w.definition}</p>
          <p className="text-xs text-slate-500 mt-2 italic">&quot;{w.example}&quot;</p>
        </div>
      </div>
    </div>
  )
}
