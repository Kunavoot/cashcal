import { DENOMINATIONS_SATANG, formatDenomination } from '../domain/money'
import { type Picked } from '../domain/picked'
import { MoneyPiece } from './MoneyPiece'

type ChangeTrayProps = {
  picked: Picked
  disabled: boolean
  onReturn: (denomSatang: (typeof DENOMINATIONS_SATANG)[number]) => void
}

export function ChangeTray({ picked, disabled, onReturn }: ChangeTrayProps) {
  const visible = DENOMINATIONS_SATANG.filter((denom) => picked[denom] > 0)
  return (
    <section className="tray" data-tray="change">
      <div className="tray__head">
        <h2>ถาดทอน</h2>
      </div>
      <div className="tray__grid">
        {visible.length === 0 ? (
          <p className="tray__empty">เงินที่หยิบจากคลังเงินจะมาอยู่ที่นี่</p>
        ) : null}
        {visible.map((denomSatang) => (
          <MoneyPiece
            key={denomSatang}
            denomSatang={denomSatang}
            count={picked[denomSatang]}
            disabled={disabled}
            actionLabel={`คืน ${formatDenomination(denomSatang)}`}
            onClick={() => onReturn(denomSatang)}
          />
        ))}
      </div>
    </section>
  )
}
