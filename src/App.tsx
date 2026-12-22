import { useReducer, useRef, useState } from 'react'
import { ActionBar } from './components/ActionBar'
import { CashTray } from './components/CashTray'
import { ChangeTray } from './components/ChangeTray'
import { FlyAnimation, type Flight } from './components/FlyAnimation'
import { ResultPanel } from './components/ResultPanel'
import { TargetAmount } from './components/TargetAmount'
import { rollTarget } from './domain/dice'
import {
  formatDenomination,
  formatSatang,
  type DenominationSatang,
} from './domain/money'
import { pickedTotal } from './domain/picked'
import {
  canClear,
  canConfirm,
  canPick,
  gameReducer,
  initialGameState,
} from './state/gameReducer'
import './App.css'

function trayCenter(tray: 'cash' | 'change') {
  const node = document.querySelector(`[data-tray="${tray}"]`)
  const rect = node?.getBoundingClientRect()
  return {
    x: (rect?.left ?? 0) + (rect?.width ?? 0) / 2,
    y: (rect?.top ?? 0) + (rect?.height ?? 0) / 2,
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState)
  const [diceSpinning, setDiceSpinning] = useState(false)
  const [flights, setFlights] = useState<Flight[]>([])
  const flightId = useRef(0)
  const pickingDisabled = !canPick(state)

  function startFlight(
    denomSatang: DenominationSatang,
    from: 'cash' | 'change',
    to: 'cash' | 'change',
  ) {
    const origin = trayCenter(from)
    const dest = trayCenter(to)
    flightId.current += 1
    setFlights((current) => [
      ...current,
      {
        id: flightId.current,
        label: formatDenomination(denomSatang),
        fromX: origin.x,
        fromY: origin.y,
        toX: dest.x,
        toY: dest.y,
      },
    ])
  }

  function handleRoll() {
    const rolled = rollTarget()
    setFlights([])
    dispatch({ type: 'rollDice', satang: rolled.satang, display: rolled.display })
    setDiceSpinning(true)
    window.setTimeout(() => setDiceSpinning(false), 400)
  }

  return (
    <main className="app">
      <h1>Cashcal</h1>
      <TargetAmount
        value={state.targetInput}
        error={state.inputError}
        diceSpinning={diceSpinning}
        onChange={(value) => {
          setFlights([])
          dispatch({ type: 'setTargetInput', value })
        }}
        onCommit={() => dispatch({ type: 'commitTargetInput' })}
        onRoll={handleRoll}
      />
      <div className="board">
        <CashTray
          disabled={pickingDisabled}
          onPick={(denomSatang) => {
            startFlight(denomSatang, 'cash', 'change')
            dispatch({ type: 'addPiece', denomSatang })
          }}
        />
        <ChangeTray
          picked={state.picked}
          disabled={pickingDisabled}
          onReturn={(denomSatang) => {
            startFlight(denomSatang, 'change', 'cash')
            dispatch({ type: 'removePiece', denomSatang })
          }}
        />
      </div>
      <p>
        ยอดที่ต้องทอน {state.targetSatang === null ? '—' : formatSatang(state.targetSatang)}
        {' · '}
        ทอนแล้ว {formatSatang(pickedTotal(state.picked))}
      </p>
      <ActionBar
        clearDisabled={!canClear(state)}
        confirmDisabled={!canConfirm(state)}
        onClear={() => {
          setFlights([])
          dispatch({ type: 'clear' })
        }}
        onConfirm={() => dispatch({ type: 'confirm' })}
      />
      <ResultPanel
        status={state.roundStatus}
        feedback={state.feedback}
        onNext={handleRoll}
        onPause={() => dispatch({ type: 'pause' })}
      />
      <FlyAnimation
        flights={flights}
        onFlightEnd={(id) =>
          setFlights((current) => current.filter((flight) => flight.id !== id))
        }
      />
    </main>
  )
}
