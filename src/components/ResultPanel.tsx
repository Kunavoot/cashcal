import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { RoundStatus } from '../state/gameReducer'

type ResultPanelProps = {
  status: RoundStatus
  feedback: string
  score: number
  onNext: () => void
  onPause: () => void
}

export function ResultPanel({
  status,
  feedback,
  score,
  onNext,
  onPause,
}: ResultPanelProps) {
  const nextButton = useRef<HTMLButtonElement>(null)
  const isSuccess = status === 'success' && Boolean(feedback)

  useEffect(() => {
    if (!isSuccess) return
    nextButton.current?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onPause()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isSuccess, onPause])

  if (!feedback || status === 'paused') return null

  if (isSuccess) {
    return createPortal(
      <div
        className="result-modal"
        onClick={(event) => {
          if (event.target === event.currentTarget) onPause()
        }}
      >
        <section
          className="result-modal__dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-modal-title"
        >
          <span className="result-modal__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6.5 12.5 3.6 3.6 7.4-8.2" />
            </svg>
          </span>
          <p id="result-modal-title" className="result-modal__title">
            {feedback}
          </p>
          <p className="result-modal__score">
            +1 คะแนน · คะแนนรวม {score}
          </p>
          <div className="result-panel__actions">
            <button ref={nextButton} type="button" className="btn btn--primary" onClick={onNext}>
              สุ่มต่อ
            </button>
            <button type="button" className="btn btn--soft" onClick={onPause}>
              พัก
            </button>
          </div>
        </section>
      </div>,
      document.body,
    )
  }

  return (
    <section className="result-panel">
      <p>{feedback}</p>
    </section>
  )
}
