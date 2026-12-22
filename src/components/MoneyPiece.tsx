import {
  denominationGroup,
  formatDenomination,
  type DenominationSatang,
} from '../domain/money'

type MoneyPieceProps = {
  denomSatang: DenominationSatang
  count?: number
  disabled?: boolean
  actionLabel: string
  onClick: () => void
}

export function MoneyPiece({
  denomSatang,
  count,
  disabled = false,
  actionLabel,
  onClick,
}: MoneyPieceProps) {
  const group = denominationGroup(denomSatang)
  return (
    <button
      type="button"
      className={`money-piece money-piece--${group}`}
      disabled={disabled}
      aria-label={actionLabel}
      onClick={onClick}
    >
      <span className="money-piece__value">{formatDenomination(denomSatang)}</span>
      {typeof count === 'number' ? (
        <span className="money-piece__count">× {count}</span>
      ) : null}
    </button>
  )
}
