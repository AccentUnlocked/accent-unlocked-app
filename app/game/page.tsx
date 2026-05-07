'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Heart, Trophy, RotateCcw, Timer } from 'lucide-react'
import { words, Word } from '@/lib/words'
import { useStore } from '@/lib/store'
import LevelBadge from '@/components/LevelBadge'

const GAME_DURATION = 60
const MAX_LIVES     = 3

type GameStatus = 'idle' | 'playing' | 'finished'

interface RoundResult { word: string; correct: boolean; timeTaken: number }

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

// Build a sentence with the target word blanked out
function buildCloze(word: Word): { before: string; after: string } {
  const lower = word.example.toLowerCase()
  const idx   = lower.indexOf(word.word.toLowerCase())
  if (idx === -1) return { before: word.example, after: '' }
  return {
    before: word.example.slice(0, idx),
    after:  word.example.slice(idx + word.word.length),
  }
}

export default function GamePage() {
  const [status,      setStatus]      = useState<GameStatus>('idle')
  const [queue,       setQueue]       = useState<Word[]>([])
  const [index,       setIndex]       = useState(0)
  const [typed,       setTyped]       = useState('')
  const [timeLeft,    setTimeLeft]    = useState(GAME_DURATION)
  const [score,       setScore]       = useState(0)
  const [lives,       setLives]       = useState(MAX_LIVES)
  const [combo,       setCombo]       = useState(0)
  const [maxCombo,    setMaxCombo]    = useState(0)
  const [results,     setResults]     = useState<RoundResult[]>([])
  const [shake,       setShake]       = useState(false)
  const [flash,       setFlash]       = useState<'correct' | 'wrong' | null>(null)
  const [roundStart,  setRoundStart]  = useState(0)

  const inputRef   = useRef<HTMLInputElement>(null)
  const timerRef   = useRef<NodeJS.Timeout | null>(null)
  const updateHS   = useStore(s => s.updateHighScore)
  const incGames   = useStore(s => s.incrementGames)
  const highScore  = useStore(s => s.highScore)

  const current = queue[index]

  // Timer
  useEffect(() => {
    if (status !== 'playing') return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!)
          endGame()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [status]) // eslint-disable-line

  const endGame = useCallback(() => {
    setStatus('finished')
    incGames()
  }, [incGames])

  const startGame = () => {
    const q = shuffle(words).slice(0, 20)
    setQueue(q)
    setIndex(0)
    setTyped('')
    setTimeLeft(GAME_DURATION)
    setScore(0)
    setLives(MAX_LIVES)
    setCombo(0)
    setMaxCombo(0)
    setResults([])
    setFlash(null)
    setRoundStart(Date.now())
    setStatus('playing')
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const nextWord = useCallback((correct: boolean) => {
    const timeTaken = Date.now() - roundStart
    const word = current?.word ?? ''

    setResults(r => [...r, { word, correct, timeTaken }])
    setFlash(correct ? 'correct' : 'wrong')
    setTimeout(() => setFlash(null), 400)

    if (correct) {
      const points = 10 + combo * 3
      setScore(s => s + points)
      setCombo(c => {
        const next = c + 1
        setMaxCombo(m => Math.max(m, next))
        return next
      })
    } else {
      setCombo(0)
      const newLives = lives - 1
      setLives(newLives)
      if (newLives <= 0) {
        endGame()
        return
      }
    }

    const next = index + 1
    if (next >= queue.length) {
      endGame()
    } else {
      setIndex(next)
      setTyped('')
      setRoundStart(Date.now())
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [current, combo, lives, index, queue.length, roundStart, endGame])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== 'playing') return
    const val = e.target.value
    setTyped(val)

    // Check if complete
    if (val.toLowerCase() === current?.word.toLowerCase()) {
      nextWord(true)
      setTyped('')
    } else if (val.length > current?.word.length) {
      // Too long — wrong
      setShake(true)
      setTimeout(() => setShake(false), 300)
    }
  }

  const handleSkip = () => {
    if (status !== 'playing' || !current) return
    nextWord(false)
    setTyped('')
    setShake(true)
    setTimeout(() => setShake(false), 300)
  }

  // Finish: save high score
  useEffect(() => {
    if (status === 'finished') updateHS(score)
  }, [status, score, updateHS])

  if (status === 'idle')     return <Intro onStart={startGame} highScore={highScore} />
  if (status === 'finished') return <Results score={score} results={results} maxCombo={maxCombo} highScore={highScore} onPlay={startGame} />

  const cloze      = current ? buildCloze(current) : { before: '', after: '' }
  const timerPct   = (timeLeft / GAME_DURATION) * 100
  const timerColor = timeLeft > 20 ? 'from-sky-500 to-violet-500' : timeLeft > 10 ? 'from-amber-500 to-orange-500' : 'from-red-500 to-rose-600'

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* HUD */}
      <div className="flex items-center justify-between">
        {/* Lives */}
        <div className="flex gap-1">
          {Array.from({ length: MAX_LIVES }).map((_, i) => (
            <Heart key={i} size={18} className={i < lives ? 'text-red-400 fill-red-400' : 'text-white/15 fill-white/10'} />
          ))}
        </div>

        {/* Score */}
        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <motion.span
              key={combo}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full"
            >
              ×{combo} combo
            </motion.span>
          )}
          <span className="text-lg font-bold">{score}</span>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-1.5 text-slate-300">
          <Timer size={15} />
          <span className="text-sm font-semibold tabular-nums w-6">{timeLeft}</span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${timerColor} rounded-full transition-colors duration-1000`}
          animate={{ width: `${timerPct}%` }}
          transition={{ duration: 1, ease: 'linear' }}
        />
      </div>

      {/* Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current?.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.18 }}
          className={`card p-6 sm:p-8 transition-colors duration-200 ${
            flash === 'correct' ? 'border-emerald-500/60 bg-emerald-500/8' :
            flash === 'wrong'   ? 'border-red-500/60 bg-red-500/8' : ''
          }`}
        >
          {current && (
            <>
              <div className="flex items-center justify-between mb-5">
                <LevelBadge level={current.level} />
                <span className="text-xs text-slate-600">{index + 1} / {queue.length}</span>
              </div>

              {/* Sentence with blank */}
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed mb-6 text-center">
                <span>{cloze.before}</span>
                <span className="inline-flex items-center mx-1">
                  {/* Letter boxes */}
                  {current.word.split('').map((letter, i) => {
                    const t = typed[i]
                    const correct = t !== undefined && t.toLowerCase() === letter.toLowerCase()
                    const wrong   = t !== undefined && t.toLowerCase() !== letter.toLowerCase()
                    return (
                      <span
                        key={i}
                        className={`inline-flex items-center justify-center w-6 h-8 mx-0.5 rounded text-sm font-bold border-b-2 transition-colors ${
                          correct ? 'text-emerald-400 border-emerald-400' :
                          wrong   ? 'text-red-400 border-red-400 animate-shake' :
                          t !== undefined ? 'text-white border-sky-400' :
                          'text-transparent border-white/25'
                        }`}
                      >
                        {t || '_'}
                      </span>
                    )
                  })}
                </span>
                <span>{cloze.after}</span>
              </p>

              {/* Definition hint */}
              <p className="text-center text-sm text-slate-500 italic mb-6">
                💡 {current.definition}
              </p>

              {/* Input */}
              <div className={`flex gap-2 ${shake ? 'animate-shake' : ''}`}>
                <input
                  ref={inputRef}
                  value={typed}
                  onChange={handleInput}
                  placeholder={`Type the ${current.word.length}-letter word…`}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm outline-none focus:border-sky-500/60 transition-colors"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                <button
                  onClick={handleSkip}
                  className="px-4 py-3 rounded-xl border border-white/10 text-slate-500 text-sm hover:text-white hover:border-white/20 transition-colors"
                >
                  Skip
                </button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Combo flash */}
      <AnimatePresence>
        {flash === 'correct' && combo >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-1/3 left-1/2 -translate-x-1/2 pointer-events-none"
          >
            <span className="text-3xl font-black text-amber-400">
              {combo >= 5 ? '🔥 ON FIRE!' : combo >= 3 ? '⚡ COMBO!!' : ''}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Intro({ onStart, highScore }: { onStart: () => void; highScore: number }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return (
    <div className="max-w-lg mx-auto text-center space-y-6 pt-8">
      <div className="text-6xl">⚡</div>
      <div>
        <h1 className="text-3xl font-bold mb-3">Word Blitz</h1>
        <p className="text-slate-400 leading-relaxed">
          A sentence appears with a word missing. Type the correct word before time runs out.
          Build combos for bonus points!
        </p>
      </div>

      <div className="card p-5 text-left space-y-2.5">
        <Rule icon="🕐" text="60 seconds on the clock" />
        <Rule icon="❤️" text="3 lives — wrong answers cost a life" />
        <Rule icon="⚡" text="Combo multiplier for streaks of correct answers" />
        <Rule icon="💡" text="Definition shown as a hint below the sentence" />
      </div>

      {mounted && highScore > 0 && (
        <div className="flex items-center justify-center gap-2 text-amber-400 text-sm">
          <Trophy size={15} /> Your best: {highScore} pts
        </div>
      )}

      <button onClick={onStart} className="btn-primary text-base px-8 py-3">
        <Zap size={18} /> Start Game
      </button>
    </div>
  )
}

function Rule({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-300">
      <span className="text-lg">{icon}</span>
      {text}
    </div>
  )
}

function Results({
  score, results, maxCombo, highScore, onPlay,
}: {
  score: number; results: RoundResult[]; maxCombo: number; highScore: number; onPlay: () => void
}) {
  const correct  = results.filter(r => r.correct).length
  const accuracy = results.length > 0 ? Math.round((correct / results.length) * 100) : 0
  const isNew    = score > 0 && score === highScore

  return (
    <div className="max-w-lg mx-auto space-y-6 pt-4">
      <div className="text-center space-y-2">
        <div className="text-5xl">{accuracy >= 80 ? '🏆' : accuracy >= 50 ? '💪' : '📚'}</div>
        <h2 className="text-2xl font-bold">
          {isNew ? '🎉 New high score!' : 'Game over!'}
        </h2>
      </div>

      {/* Score summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Score',    value: score,        color: 'text-sky-400'     },
          { label: 'Accuracy', value: `${accuracy}%`, color: 'text-violet-400' },
          { label: 'Best Combo', value: `×${maxCombo}`, color: 'text-amber-400'  },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4 text-center">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Word list */}
      <div className="card p-4 max-h-52 overflow-y-auto space-y-1.5">
        <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Round breakdown</p>
        {results.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className={r.correct ? 'text-white' : 'text-slate-600 line-through'}>{r.word}</span>
            <span className={r.correct ? 'text-emerald-400' : 'text-red-400'}>{r.correct ? '✓' : '✗'}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3 justify-center">
        <button onClick={onPlay} className="btn-primary">
          <RotateCcw size={15} /> Play again
        </button>
      </div>
    </div>
  )
}
