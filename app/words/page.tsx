'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Volume2, ChevronDown } from 'lucide-react'
import { words, Level } from '@/lib/words'
import { useStore } from '@/lib/store'
import { getMastery } from '@/lib/srs'
import LevelBadge from '@/components/LevelBadge'

const levels: Level[] = ['B1', 'B2', 'C1']

export default function WordsPage() {
  const [query,   setQuery]   = useState('')
  const [level,   setLevel]   = useState<Level | 'all'>('all')
  const [pos,     setPos]     = useState<string>('all')
  const [open,    setOpen]    = useState<string | null>(null)
  const progress = useStore(s => s.progress)

  const filtered = words.filter(w => {
    const matchQuery = w.word.toLowerCase().includes(query.toLowerCase()) ||
                       w.definition.toLowerCase().includes(query.toLowerCase())
    const matchLevel = level === 'all' || w.level === level
    const matchPos   = pos   === 'all' || w.partOfSpeech === pos
    return matchQuery && matchLevel && matchPos
  })

  const speak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = 0.85
    window.speechSynthesis.speak(u)
  }

  const partsOfSpeech = ['all', ...Array.from(new Set(words.map(w => w.partOfSpeech)))]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold mb-1">Word Bank</h1>
        <p className="text-slate-400 text-sm">{words.length} vocabulary words across B1, B2, and C1 levels</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search words or definitions…"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-sky-500/50 transition-colors"
          />
        </div>

        {/* Level filter */}
        <div className="flex gap-2">
          <button
            onClick={() => setLevel('all')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              level === 'all' ? 'bg-white/10 border-white/20 text-white' : 'border-white/8 text-slate-500 hover:text-white'
            }`}
          >
            All
          </button>
          {levels.map(l => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                level === l
                  ? l === 'B1' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                  : l === 'B2' ? 'bg-violet-500/20 border-violet-500/50 text-violet-300'
                  :              'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'border-white/8 text-slate-500 hover:text-white'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* POS filter */}
        <select
          value={pos}
          onChange={e => setPos(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-sky-500/50 transition-colors cursor-pointer"
        >
          {partsOfSpeech.map(p => (
            <option key={p} value={p} className="bg-[#0D1627]">
              {p === 'all' ? 'All types' : p}
            </option>
          ))}
        </select>
      </div>

      {/* Results count */}
      <p className="text-xs text-slate-600">{filtered.length} word{filtered.length !== 1 ? 's' : ''} found</p>

      {/* Word list */}
      <div className="space-y-2">
        <AnimatePresence>
          {filtered.map(w => {
            const p       = progress[w.id]
            const mastery = p ? getMastery(p) : 0
            const studied = p && (p.correctCount + p.incorrectCount) > 0
            const isOpen  = open === w.id

            return (
              <motion.div
                key={w.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="card overflow-hidden"
              >
                {/* Row */}
                <button
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/3 transition-colors"
                  onClick={() => setOpen(isOpen ? null : w.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-white">{w.word}</span>
                      <LevelBadge level={w.level} />
                      <span className="text-xs text-slate-600">{w.partOfSpeech}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{w.definition}</p>
                  </div>

                  {/* Mastery dot */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {studied && (
                      <div className="flex items-center gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${mastery >= 80 ? 'bg-emerald-400' : mastery >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} />
                        <span className="text-[10px] text-slate-600">{mastery}%</span>
                      </div>
                    )}
                    <ChevronDown
                      size={15}
                      className={`text-slate-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                </button>

                {/* Expanded */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-0 border-t border-white/5 space-y-3">
                        {/* Phonetic + speak */}
                        <div className="flex items-center justify-between pt-3">
                          <p className="text-xs text-slate-500">{w.phonetic}</p>
                          <button
                            onClick={e => { e.stopPropagation(); speak(w.word) }}
                            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-sky-400 transition-colors"
                          >
                            <Volume2 size={13} /> Pronounce
                          </button>
                        </div>

                        {/* Definition */}
                        <p className="text-sm text-slate-300 leading-relaxed">{w.definition}</p>

                        {/* Example */}
                        <div className="p-3 rounded-xl bg-white/4 border border-white/6">
                          <p className="text-xs text-slate-600 mb-1">Example sentence</p>
                          <p className="text-sm text-slate-300 italic">&quot;{w.example}&quot;</p>
                        </div>

                        {/* Mastery bar */}
                        {studied && (
                          <div>
                            <div className="flex justify-between text-xs text-slate-600 mb-1">
                              <span>Your mastery</span>
                              <span>{mastery}%</span>
                            </div>
                            <div className="h-1 bg-white/8 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${mastery >= 80 ? 'bg-emerald-400' : mastery >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                                style={{ width: `${mastery}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-600">
            <p className="text-2xl mb-2">🔍</p>
            <p>No words match your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
