'use client'
import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, ChevronRight, RotateCcw, CheckCircle } from 'lucide-react'
import { useDueWords, useStore } from '@/lib/store'
import { words } from '@/lib/words'
import LevelBadge from '@/components/LevelBadge'
import Link from 'next/link'

type Side = 'front' | 'back'

const qualityButtons = [
  { q: 1 as const, label: 'Again',  sub: '< 1 day',   color: 'border-red-500/40 hover:bg-red-500/10 text-red-400'    },
  { q: 2 as const, label: 'Hard',   sub: '1 day',      color: 'border-orange-500/40 hover:bg-orange-500/10 text-orange-400' },
  { q: 4 as const, label: 'Good',   sub: '4 days',     color: 'border-sky-500/40 hover:bg-sky-500/10 text-sky-400'    },
  { q: 5 as const, label: 'Easy',   sub: '8+ days',    color: 'border-emerald-500/40 hover:bg-emerald-500/10 text-emerald-400' },
]

export default function StudyPage() {
  const [mounted, setMounted]     = useState(false)
  const [cardIndex, setCardIndex] = useState(0)
  const [side, setSide]           = useState<Side>('front')
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [sessionTotal, setSessionTotal]     = useState(0)
  const [finished, setFinished]   = useState(false)

  const dueWords  = useDueWords()
  const studyWord = useStore(s => s.studyWord)

  useEffect(() => setMounted(true), [])

  const queue = mounted ? dueWords : []
  const current = queue[cardIndex]

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = 0.85
    window.speechSynthesis.speak(u)
  }, [])

  const handleQuality = (q: 1 | 2 | 4 | 5) => {
    if (!current) return
    studyWord(current.id, q)
    setSessionTotal(t => t + 1)
    if (q >= 4) setSessionCorrect(c => c + 1)

    const next = cardIndex + 1
    if (next >= queue.length) {
      setFinished(true)
    } else {
      setCardIndex(next)
      setSide('front')
    }
  }

  const restart = () => {
    setCardIndex(0)
    setSide('front')
    setFinished(false)
    setSessionCorrect(0)
    setSessionTotal(0)
  }

  if (!mounted) return <StudySkeleton />

  if (queue.length === 0) return <AllDone />

  if (finished) {
    const pct = sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
        <div className="text-5xl">🎉</div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Session complete!</h2>
          <p className="text-slate-400">You reviewed {sessionTotal} cards with {pct}% accuracy.</p>
        </div>
        <div className="flex gap-3">
          {dueWords.length > 0 && (
            <button onClick={restart} className="btn-ghost">
              <RotateCcw size={15} /> Review again
            </button>
          )}
          <Link href="/" className="btn-primary">Back to home</Link>
        </div>
      </div>
    )
  }

  const progress = ((cardIndex) / queue.length) * 100

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Flashcards</h1>
          <p className="text-sm text-slate-400">{queue.length - cardIndex} remaining</p>
        </div>
        <div className="text-sm text-slate-400">{cardIndex + 1} / {queue.length}</div>
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-sky-500 to-violet-500 rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id + side}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.2 }}
          className="card p-8 min-h-[300px] flex flex-col"
        >
          {side === 'front' ? (
            <FrontSide word={current} onSpeak={speak} onFlip={() => setSide('back')} />
          ) : (
            <BackSide word={current} onSpeak={speak} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Rating buttons (shown on back) */}
      {side === 'back' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-4 gap-2"
        >
          {qualityButtons.map(({ q, label, sub, color }) => (
            <button
              key={q}
              onClick={() => handleQuality(q)}
              className={`flex flex-col items-center gap-0.5 py-3 rounded-xl border text-sm font-semibold transition-colors ${color}`}
            >
              {label}
              <span className="text-[10px] font-normal opacity-60">{sub}</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  )
}

function FrontSide({ word, onSpeak, onFlip }: { word: typeof words[0]; onSpeak: (t: string) => void; onFlip: () => void }) {
  return (
    <>
      <div className="flex items-start justify-between mb-auto">
        <LevelBadge level={word.level} />
        <button onClick={() => onSpeak(word.word)} className="text-slate-500 hover:text-sky-400 transition-colors">
          <Volume2 size={18} />
        </button>
      </div>
      <div className="text-center py-8">
        <p className="text-4xl font-bold text-white mb-2">{word.word}</p>
        <p className="text-sm text-slate-500">{word.phonetic} · {word.partOfSpeech}</p>
      </div>
      <button
        onClick={onFlip}
        className="mt-auto w-full py-3 rounded-xl bg-white/8 hover:bg-white/12 transition-colors text-sm font-medium text-slate-300 flex items-center justify-center gap-2"
      >
        Reveal definition <ChevronRight size={15} />
      </button>
    </>
  )
}

function BackSide({ word, onSpeak }: { word: typeof words[0]; onSpeak: (t: string) => void }) {
  return (
    <>
      <div className="flex items-start justify-between mb-4">
        <LevelBadge level={word.level} />
        <button onClick={() => onSpeak(word.word)} className="text-slate-500 hover:text-sky-400 transition-colors">
          <Volume2 size={18} />
        </button>
      </div>
      <p className="text-2xl font-bold text-white mb-1">{word.word}</p>
      <p className="text-xs text-slate-500 mb-4">{word.phonetic} · {word.partOfSpeech}</p>
      <p className="text-slate-200 leading-relaxed mb-4">{word.definition}</p>
      <div className="mt-auto p-3 rounded-xl bg-white/5 border border-white/8">
        <p className="text-xs text-slate-500 mb-1">Example</p>
        <p className="text-sm text-slate-300 italic">&quot;{word.example}&quot;</p>
      </div>
      <p className="text-center text-xs text-slate-600 mt-4">How well did you know this?</p>
    </>
  )
}

function AllDone() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
      <CheckCircle size={48} className="text-emerald-400" />
      <div>
        <h2 className="text-2xl font-bold mb-2">All caught up!</h2>
        <p className="text-slate-400">No cards due right now. Check back later or browse the word bank.</p>
      </div>
      <div className="flex gap-3 mt-2">
        <Link href="/words" className="btn-ghost">Browse words</Link>
        <Link href="/"      className="btn-primary">Go home</Link>
      </div>
    </div>
  )
}

function StudySkeleton() {
  return (
    <div className="max-w-xl mx-auto space-y-6 animate-pulse">
      <div className="h-6 w-32 bg-white/8 rounded" />
      <div className="h-1.5 bg-white/8 rounded-full" />
      <div className="card p-8 min-h-[300px]" />
    </div>
  )
}
