import {
  DENOMINATIONS_SATANG,
  formatDenomination,
} from '../domain/money'
import { MoneyPiece } from './MoneyPiece'

type CashTrayProps = {
  disabled: boolean
  onPick: (denomSatang: (typeof DENOMINATIONS_SATANG)[number]) => void
}

export function CashTray({ disabled, onPick }: CashTrayProps) {
  return (
    <section className="tray" data-tray="cash">
      <div className="tray__head">
        <h2>คลังเงิน</h2>
        <p className="tray__hint">แตะเพื่อหยิบเงิน</p>
      </div>
      <div className="tray__grid">
        {DENOMINATIONS_SATANG.map((denomSatang) => (
          <MoneyPiece
            key={denomSatang}
            denomSatang={denomSatang}
            disabled={disabled}
            actionLabel={`หยิบ ${formatDenomination(denomSatang)}`}
            onClick={() => onPick(denomSatang)}
          />
        ))}
      </div>
    </section>
  )
}
