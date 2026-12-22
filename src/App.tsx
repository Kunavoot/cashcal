import { useReducer, useState } from 'react'
import { ActionBar } from './components/ActionBar'
import { CashTray } from './components/CashTray'
import { ChangeTray } from './components/ChangeTray'
import { ResultPanel } from './components/ResultPanel'
import { TargetAmount } from './components/TargetAmount'
import { rollTarget } from './domain/dice'
import { formatSatang } from './domain/money'
import { pickedTotal } from './domain/picked'
import {
  canClear,
  canConfirm,
  canPick,
  gameReducer,
  initialGameState,
} from './state/gameReducer'
import './App.css'

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState)
  const [diceSpinning, setDiceSpinning] = useState(false)
  const pickingDisabled = !canPick(state)

  function handleRoll() {
    const rolled = rollTarget()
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
        onChange={(value) => dispatch({ type: 'setTargetInput', value })}
        onCommit={() => dispatch({ type: 'commitTargetInput' })}
        onRoll={handleRoll}
      />
      <div className="board">
        <CashTray
          disabled={pickingDisabled}
          onPick={(denomSatang) => dispatch({ type: 'addPiece', denomSatang })}
        />
        <ChangeTray
          picked={state.picked}
          disabled={pickingDisabled}
          onReturn={(denomSatang) =>
            dispatch({ type: 'removePiece', denomSatang })
          }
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
        onClear={() => dispatch({ type: 'clear' })}
        onConfirm={() => dispatch({ type: 'confirm' })}
      />
      <ResultPanel
        status={state.roundStatus}
        feedback={state.feedback}
        onNext={handleRoll}
        onPause={() => dispatch({ type: 'pause' })}
      />
    </main>
  )
}
