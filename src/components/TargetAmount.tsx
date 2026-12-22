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
      <label htmlFor="target-amount">ยอดที่ต้องทอน</label>
      <div className="target-amount__row">
        <input
          id="target-amount"
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onCommit}
        />
        <button
          type="button"
          className={diceSpinning ? 'dice dice--spinning' : 'dice'}
          aria-label="สุ่มยอด"
          onClick={onRoll}
        >
          🎲
        </button>
      </div>
      {error ? <p className="target-amount__error">{error}</p> : null}
    </section>
  )
}
