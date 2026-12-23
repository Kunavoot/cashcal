import {
  denominationGroup,
  formatDenomination,
  type DenominationSatang,
} from '../domain/money'

export function moneyFaceClass(denomSatang: DenominationSatang) {
  return `money-face money-face--${denominationGroup(denomSatang)} money-face--${denomSatang}`
}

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
  return (
    <button
      type="button"
      className={`money-piece ${moneyFaceClass(denomSatang)}`}
      data-denom={denomSatang}
      disabled={disabled}
      aria-label={actionLabel}
      onClick={onClick}
    >
      <span className="money-face__value">{formatDenomination(denomSatang)}</span>
      {typeof count === 'number' ? (
        <span className="money-face__count">× {count}</span>
      ) : null}
    </button>
  )
}
