'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { WordProgress, createProgress, sm2, isDue } from './srs'
import { words } from './words'

interface AppState {
  // Streak
  streak: number
  lastStudyDate: string | null

  // Progress map: wordId → WordProgress
  progress: Record<string, WordProgress>

  // Game
  highScore: number
  totalGamesPlayed: number

  // Stats
  totalReviews: number

  // Actions
  studyWord:       (wordId: string, quality: 1 | 2 | 4 | 5) => void
  updateHighScore: (score: number) => void
  incrementGames:  () => void
  resetProgress:   () => void
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      streak: 0,
      lastStudyDate: null,
      progress: {},
      highScore: 0,
      totalGamesPlayed: 0,
      totalReviews: 0,

      studyWord: (wordId, quality) => {
        const state = get()
        const existing = state.progress[wordId] ?? createProgress(wordId)
        const updated  = sm2(existing, quality)

        // Streak logic
        const today = new Date().toDateString()
        const last  = state.lastStudyDate
        let streak  = state.streak
        if (last !== today) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          streak = last === yesterday.toDateString() ? streak + 1 : 1
        }

        set({
          progress: { ...state.progress, [wordId]: updated },
          lastStudyDate: today,
          streak,
          totalReviews: state.totalReviews + 1,
        })
      },

      updateHighScore: (score) => {
        if (score > get().highScore) set({ highScore: score })
      },

      incrementGames: () => set(s => ({ totalGamesPlayed: s.totalGamesPlayed + 1 })),

      resetProgress: () => set({ progress: {}, streak: 0, lastStudyDate: null, totalReviews: 0 }),
    }),
    { name: 'accent-unlocked-v1' }
  )
)

// ── Derived selectors ─────────────────────────────────────────────────────────
export function useDueWords() {
  const progress = useStore(s => s.progress)
  return words.filter(w => {
    const p = progress[w.id]
    return !p || isDue(p)
  })
}

export function useWordProgress(wordId: string) {
  return useStore(s => s.progress[wordId] ?? createProgress(wordId))
}

export function useStats() {
  const { streak, progress, totalReviews, highScore, totalGamesPlayed } = useStore()
  const learned = Object.values(progress).filter(p => p.repetitions >= 2).length
  return { streak, learned, totalReviews, highScore, totalGamesPlayed, total: words.length }
}
