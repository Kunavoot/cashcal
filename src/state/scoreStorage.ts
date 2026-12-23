const SCORE_KEY = 'cashcal.score'

export function loadScore(): number {
  try {
    const raw = window.localStorage.getItem(SCORE_KEY)
    if (raw === null) return 0
    const score = Number(raw)
    return Number.isInteger(score) && score >= 0 ? score : 0
  } catch {
    return 0
  }
}

export function saveScore(score: number) {
  try {
    window.localStorage.setItem(SCORE_KEY, String(score))
  } catch {
    // Storage can be unavailable in private browsing; the in-memory score still works.
  }
}
