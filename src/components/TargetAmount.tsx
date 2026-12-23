type TargetAmountProps = {
  value: string
  error: string
  diceSpinning: boolean
  onChange: (value: string) => void
  onCommit: () => void
  onRoll: () => void
}

export function TargetAmount({
  value,
  error,
  diceSpinning,
  onChange,
  onCommit,
  onRoll,
}: TargetAmountProps) {
  return (
    <section className="target-amount">
      <div className="target-amount__field">
        <label htmlFor="target-amount">ยอดที่ต้องทอน</label>
        <div className="target-amount__row">
          <div className={error ? 'target-amount__input target-amount__input--error' : 'target-amount__input'}>
            <input
              id="target-amount"
              inputMode="decimal"
              placeholder="0.00"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onBlur={onCommit}
            />
            <span className="target-amount__unit" aria-hidden="true">
              บาท
            </span>
          </div>
          <button
            type="button"
            className={diceSpinning ? 'dice dice--spinning' : 'dice'}
            aria-label="สุ่มยอด"
            title="สุ่มยอด"
            onClick={onRoll}
          >
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
              <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
              <circle cx="8.5" cy="8.5" r="1.15" fill="currentColor" stroke="none" />
              <circle cx="15.5" cy="8.5" r="1.15" fill="currentColor" stroke="none" />
              <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
              <circle cx="8.5" cy="15.5" r="1.15" fill="currentColor" stroke="none" />
              <circle cx="15.5" cy="15.5" r="1.15" fill="currentColor" stroke="none" />
            </svg>
          </button>
        </div>
        {error ? <p className="target-amount__error">{error}</p> : null}
      </div>
      <p className="target-amount__hint">พิมพ์ยอดที่ต้องการทอน หรือสุ่มด้วยลูกเต๋า</p>
    </section>
  )
}
