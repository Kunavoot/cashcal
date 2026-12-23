import { useEffect, useReducer, useRef, useState } from 'react'
import { ActionBar } from './components/ActionBar'
import { CashTray } from './components/CashTray'
import { ChangeTray } from './components/ChangeTray'
import { FlyAnimation, type Flight } from './components/FlyAnimation'
import { ResultPanel } from './components/ResultPanel'
import { TargetAmount } from './components/TargetAmount'
import { ThemeToggle } from './components/ThemeToggle'
import { rollTarget } from './domain/dice'
import { type DenominationSatang } from './domain/money'
import {
  canClear,
  canConfirm,
  canPick,
  gameReducer,
  initialGameState,
} from './state/gameReducer'
import { loadScore, saveScore } from './state/scoreStorage'
import './App.css'

function trayPoint(tray: 'cash' | 'change', denomSatang: DenominationSatang) {
  const node =
    document.querySelector(`[data-tray="${tray}"] [data-denom="${denomSatang}"]`) ??
    document.querySelector(`[data-tray="${tray}"]`)
  const rect = node?.getBoundingClientRect()
  return {
    x: (rect?.left ?? 0) + (rect?.width ?? 0) / 2,
    y: (rect?.top ?? 0) + (rect?.height ?? 0) / 2,
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState, (initial) => ({
    ...initial,
    score: loadScore(),
  }))

  useEffect(() => {
    saveScore(state.score)
  }, [state.score])
  const [diceSpinning, setDiceSpinning] = useState(false)
  const [flights, setFlights] = useState<Flight[]>([])
  const flightId = useRef(0)
  const pickingDisabled = !canPick(state)

  function startFlight(
    denomSatang: DenominationSatang,
    from: 'cash' | 'change',
    to: 'cash' | 'change',
  ) {
    const origin = trayPoint(from, denomSatang)
    const dest = trayPoint(to, denomSatang)
    flightId.current += 1
    setFlights((current) => [
      ...current,
      {
        id: flightId.current,
        denomSatang,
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
      <header className="app__header">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            ฿
          </span>
          <div className="brand__text">
            <h1>Cashcal</h1>
            <p className="brand__tagline">ฝึกทอนเงินให้คล่องมือ</p>
          </div>
        </div>
        <div className="app__tools">
          <div className="score">
            <p className="score__value" aria-live="polite">
              คะแนน <strong>{state.score}</strong>
            </p>
            <button
              type="button"
              className="score__reset"
              disabled={state.score === 0}
              onClick={() => dispatch({ type: 'resetScore' })}
            >
              รีเซ็ตคะแนน
            </button>
          </div>
          <ThemeToggle />
        </div>
      </header>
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
        score={state.score}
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
