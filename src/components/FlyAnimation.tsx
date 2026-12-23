import {
  denominationGroup,
  formatDenomination,
  type DenominationSatang,
} from '../domain/money'
import { moneyFaceClass } from './MoneyPiece'

export type Flight = {
  id: number
  denomSatang: DenominationSatang
  fromX: number
  fromY: number
  toX: number
  toY: number
}

type FlyAnimationProps = {
  flights: Flight[]
  onFlightEnd: (id: number) => void
}

export function FlyAnimation({ flights, onFlightEnd }: FlyAnimationProps) {
  return (
    <div className="fly-layer" aria-hidden="true">
      {flights.map((flight) => {
        const group = denominationGroup(flight.denomSatang)
        const direction = flight.toX >= flight.fromX ? 'forward' : 'back'
        return (
          <span
            key={flight.id}
            className={`fly-piece fly-piece--${group} fly-piece--${direction}`}
            data-fly-denom={flight.denomSatang}
            style={{
              left: flight.fromX,
              top: flight.fromY,
              ['--dx' as string]: `${flight.toX - flight.fromX}px`,
              ['--dy' as string]: `${flight.toY - flight.fromY}px`,
            }}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) onFlightEnd(flight.id)
            }}
          >
            <span className="fly-piece__body">
              <span className={moneyFaceClass(flight.denomSatang)}>
                <span className="money-face__value">
                  {formatDenomination(flight.denomSatang)}
                </span>
              </span>
            </span>
          </span>
        )
      })}
    </div>
  )
}
