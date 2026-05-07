export interface WordProgress {
  wordId: string
  interval: number       // days until next review
  easeFactor: number     // default 2.5, min 1.3
  nextReview: string     // ISO date string
  repetitions: number
  correctCount: number
  incorrectCount: number
}

export function createProgress(wordId: string): WordProgress {
  return {
    wordId,
    interval: 0,
    easeFactor: 2.5,
    nextReview: new Date().toISOString(),
    repetitions: 0,
    correctCount: 0,
    incorrectCount: 0,
  }
}

// SM-2 algorithm. quality: 1=again, 2=hard, 4=good, 5=easy
export function sm2(progress: WordProgress, quality: 1 | 2 | 4 | 5): WordProgress {
  const q = quality
  let { interval, easeFactor, repetitions } = progress

  if (q >= 3) {
    if (repetitions === 0)      interval = 1
    else if (repetitions === 1) interval = 4
    else                        interval = Math.round(interval * easeFactor)
    repetitions += 1
  } else {
    repetitions = 0
    interval = 1
  }

  easeFactor = Math.max(1.3, easeFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))

  const next = new Date()
  next.setDate(next.getDate() + interval)

  return {
    ...progress,
    interval,
    easeFactor,
    repetitions,
    nextReview: next.toISOString(),
    correctCount:   q >= 3 ? progress.correctCount   + 1 : progress.correctCount,
    incorrectCount: q < 3  ? progress.incorrectCount + 1 : progress.incorrectCount,
  }
}

export function isDue(progress: WordProgress): boolean {
  return new Date(progress.nextReview) <= new Date()
}

export function getMastery(progress: WordProgress): number {
  const total = progress.correctCount + progress.incorrectCount
  if (total === 0) return 0
  return Math.round((progress.correctCount / total) * 100)
}
