export type Flight = {
  id: number
  label: string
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
      {flights.map((flight) => (
        <span
          key={flight.id}
          className="fly-piece"
          style={{
            left: flight.fromX,
            top: flight.fromY,
            ['--dx' as string]: `${flight.toX - flight.fromX}px`,
            ['--dy' as string]: `${flight.toY - flight.fromY}px`,
          }}
          onAnimationEnd={() => onFlightEnd(flight.id)}
        >
          {flight.label}
        </span>
      ))}
    </div>
  )
}
