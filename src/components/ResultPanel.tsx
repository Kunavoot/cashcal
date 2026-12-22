import type { RoundStatus } from '../state/gameReducer'

type ResultPanelProps = {
  status: RoundStatus
  feedback: string
  onNext: () => void
  onPause: () => void
}

export function ResultPanel({
  status,
  feedback,
  onNext,
  onPause,
}: ResultPanelProps) {
  if (!feedback) return null
  return (
    <section className="result-panel">
      <p>{feedback}</p>
      {status === 'success' ? (
        <div className="result-panel__actions">
          <button type="button" onClick={onNext}>
            สุ่มต่อ
          </button>
          <button type="button" onClick={onPause}>
            พัก
          </button>
        </div>
      ) : null}
    </section>
  )
}
