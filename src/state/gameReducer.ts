import { formatSatang } from '../domain/money'
import {
  addPiece,
  emptyPicked,
  isDenominationSatang,
  pickedCount,
  pickedTotal,
  removePiece,
  type Picked,
} from '../domain/picked'
import { parseTarget } from '../domain/target'

export type RoundStatus = 'idle' | 'playing' | 'wrong' | 'success' | 'paused'

export type GameState = {
  targetInput: string
  targetSatang: number | null
  picked: Picked
  roundStatus: RoundStatus
  feedback: string
  inputError: string
}

export type GameAction =
  | { type: 'setTargetInput'; value: string }
  | { type: 'commitTargetInput' }
  | { type: 'rollDice'; satang: number; display: string }
  | { type: 'addPiece'; denomSatang: number }
  | { type: 'removePiece'; denomSatang: number }
  | { type: 'clear' }
  | { type: 'confirm' }
  | { type: 'pause' }

export const initialGameState: GameState = {
  targetInput: '',
  targetSatang: null,
  picked: emptyPicked(),
  roundStatus: 'idle',
  feedback: '',
  inputError: '',
}

export function canPick(state: GameState): boolean {
  return (
    state.targetSatang !== null &&
    (state.roundStatus === 'playing' || state.roundStatus === 'wrong')
  )
}

export function canClear(state: GameState): boolean {
  return pickedCount(state.picked) > 0
}

export function canConfirm(state: GameState): boolean {
  return (
    state.targetSatang !== null &&
    state.inputError === '' &&
    state.roundStatus !== 'success' &&
    state.roundStatus !== 'paused'
  )
}

function startRound(satang: number, display: string): GameState {
  return {
    targetInput: display,
    targetSatang: satang,
    picked: emptyPicked(),
    roundStatus: 'playing',
    feedback: '',
    inputError: '',
  }
}

function idleFromInput(value: string): GameState {
  return {
    ...initialGameState,
    targetInput: value,
    picked: emptyPicked(),
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'setTargetInput': {
      const parsed = parseTarget(action.value)
      if (parsed.status === 'empty') {
        return idleFromInput(action.value)
      }
      if (parsed.status === 'invalid') {
        return { ...state, targetInput: action.value, inputError: parsed.error }
      }
      if (state.targetSatang === parsed.satang) {
        return {
          ...state,
          targetInput: action.value,
          inputError: '',
        }
      }
      return startRound(parsed.satang, action.value)
    }
    case 'commitTargetInput': {
      const parsed = parseTarget(state.targetInput)
      if (parsed.status !== 'valid') return state
      if (state.targetSatang === parsed.satang) {
        return { ...state, targetInput: parsed.display, inputError: '' }
      }
      return startRound(parsed.satang, parsed.display)
    }
    case 'rollDice':
      return startRound(action.satang, action.display)
    case 'addPiece': {
      if (!canPick(state) || !isDenominationSatang(action.denomSatang)) {
        return state
      }
      return {
        ...state,
        picked: addPiece(state.picked, action.denomSatang),
        roundStatus: 'playing',
        feedback: '',
      }
    }
    case 'removePiece': {
      if (!canPick(state) || !isDenominationSatang(action.denomSatang)) {
        return state
      }
      if (state.picked[action.denomSatang] === 0) return state
      return {
        ...state,
        picked: removePiece(state.picked, action.denomSatang),
        roundStatus: 'playing',
        feedback: '',
      }
    }
    case 'clear': {
      if (!canClear(state)) return state
      return {
        ...state,
        picked: emptyPicked(),
        feedback: '',
        roundStatus: state.targetSatang === null ? 'idle' : 'playing',
      }
    }
    case 'confirm': {
      const parsed = parseTarget(state.targetInput)
      const ready =
        parsed.status === 'valid'
          ? state.targetSatang === parsed.satang
            ? { ...state, targetInput: parsed.display, inputError: '' }
            : startRound(parsed.satang, parsed.display)
          : state
      if (!canConfirm(ready) || ready.targetSatang === null) return ready
      const total = pickedTotal(ready.picked)
      const delta = total - ready.targetSatang
      if (delta === 0) {
        return { ...ready, roundStatus: 'success', feedback: 'ทอนถูกต้อง' }
      }
      if (delta < 0) {
        return {
          ...ready,
          roundStatus: 'wrong',
          feedback: `ยังขาด ${formatSatang(-delta)}`,
        }
      }
      return {
        ...ready,
        roundStatus: 'wrong',
        feedback: `เกินไป ${formatSatang(delta)}`,
      }
    }
    case 'pause': {
      if (state.roundStatus !== 'success') return state
      return { ...state, roundStatus: 'paused' }
    }
    default:
      return state
  }
}
