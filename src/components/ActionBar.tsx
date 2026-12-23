type ActionBarProps = {
  clearDisabled: boolean
  confirmDisabled: boolean
  onClear: () => void
  onConfirm: () => void
}

export function ActionBar({
  clearDisabled,
  confirmDisabled,
  onClear,
  onConfirm,
}: ActionBarProps) {
  return (
    <div className="action-bar">
      <button
        type="button"
        className="btn btn--soft"
        onClick={onClear}
        disabled={clearDisabled}
      >
        ล้าง
      </button>
      <button
        type="button"
        className="btn btn--primary"
        onClick={onConfirm}
        disabled={confirmDisabled}
      >
        ยืนยัน
      </button>
    </div>
  )
}
