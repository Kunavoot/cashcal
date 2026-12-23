import { describe, expect, it } from 'vitest'
import { TARGET_ERROR } from '../domain/target'
import {
  canClear,
  canConfirm,
  canPick,
  gameReducer,
  initialGameState,
  type GameState,
} from './gameReducer'

function reduce(actions: Parameters<typeof gameReducer>[1][], start: GameState = initialGameState) {
  return actions.reduce(gameReducer, start)
}

describe('gameReducer', () => {
  it('starts idle with picking disabled', () => {
    expect(initialGameState.roundStatus).toBe('idle')
    expect(canPick(initialGameState)).toBe(false)
    expect(canConfirm(initialGameState)).toBe(false)
    expect(canClear(initialGameState)).toBe(false)
  })

  it('starts a round from a valid typed target', () => {
    const state = reduce([
      { type: 'setTargetInput', value: '37.5' },
      { type: 'commitTargetInput' },
    ])
    expect(state.targetInput).toBe('37.50')
    expect(state.targetSatang).toBe(3750)
    expect(state.roundStatus).toBe('playing')
    expect(canPick(state)).toBe(true)
  })

  it('keeps the tray when blur normalizes to the same amount', () => {
    let state = reduce([
      { type: 'setTargetInput', value: '37.50' },
      { type: 'addPiece', denomSatang: 2000 },
      { type: 'setTargetInput', value: '37.5' },
      { type: 'commitTargetInput' },
    ])
    expect(state.targetSatang).toBe(3750)
    expect(state.picked[2000]).toBe(1)
    expect(state.roundStatus).toBe('playing')
  })

  it('clears the tray when a different valid target is typed', () => {
    const state = reduce([
      { type: 'setTargetInput', value: '37.50' },
      { type: 'addPiece', denomSatang: 2000 },
      { type: 'setTargetInput', value: '10' },
    ])
    expect(state.targetSatang).toBe(1000)
    expect(state.picked[2000]).toBe(0)
  })

  it('keeps the current round when typing becomes invalid', () => {
    const state = reduce([
      { type: 'setTargetInput', value: '37.50' },
      { type: 'addPiece', denomSatang: 2000 },
      { type: 'setTargetInput', value: '37,50' },
    ])
    expect(state.inputError).toBe(TARGET_ERROR)
    expect(state.targetSatang).toBe(3750)
    expect(state.picked[2000]).toBe(1)
    expect(canConfirm(state)).toBe(false)
  })

  it('returns to idle when the field is cleared or whitespace', () => {
    const started = reduce([
      { type: 'setTargetInput', value: '37.50' },
      { type: 'addPiece', denomSatang: 2000 },
    ])
    const empty = gameReducer(started, { type: 'setTargetInput', value: '   ' })
    expect(empty.roundStatus).toBe('idle')
    expect(empty.picked[2000]).toBe(0)
    expect(canPick(empty)).toBe(false)
  })

  it('reports shortfall on an empty tray', () => {
    const state = reduce([
      { type: 'setTargetInput', value: '37.50' },
      { type: 'confirm' },
    ])
    expect(state.roundStatus).toBe('wrong')
    expect(state.feedback).toBe('ยังขาด 37.50')
    expect(canPick(state)).toBe(true)
  })

  it('reports overage and exact match', () => {
    const over = reduce([
      { type: 'setTargetInput', value: '1.00' },
      { type: 'addPiece', denomSatang: 200 },
      { type: 'confirm' },
    ])
    expect(over.feedback).toBe('เกินไป 1.00')

    const match = reduce([
      { type: 'setTargetInput', value: '0.75' },
      { type: 'addPiece', denomSatang: 50 },
      { type: 'addPiece', denomSatang: 25 },
      { type: 'confirm' },
    ])
    expect(match.roundStatus).toBe('success')
    expect(match.feedback).toBe('ทอนถูกต้อง')
    expect(canPick(match)).toBe(false)
  })

  it('treats 0.00 as success only with an empty tray', () => {
    const success = reduce([
      { type: 'setTargetInput', value: '0' },
      { type: 'confirm' },
    ])
    expect(success.roundStatus).toBe('success')

    const over = reduce([
      { type: 'setTargetInput', value: '0.00' },
      { type: 'addPiece', denomSatang: 25 },
      { type: 'confirm' },
    ])
    expect(over.feedback).toBe('เกินไป 0.25')
  })

  it('clears only picked money and unlocks after success', () => {
    const success = reduce([
      { type: 'setTargetInput', value: '1.00' },
      { type: 'addPiece', denomSatang: 100 },
      { type: 'confirm' },
    ])
    const cleared = gameReducer(success, { type: 'clear' })
    expect(cleared.targetSatang).toBe(100)
    expect(cleared.picked[100]).toBe(0)
    expect(cleared.roundStatus).toBe('playing')
    expect(canPick(cleared)).toBe(true)
  })

  it('pauses after success and starts a new round on dice', () => {
    const paused = reduce([
      { type: 'setTargetInput', value: '1.00' },
      { type: 'addPiece', denomSatang: 100 },
      { type: 'confirm' },
      { type: 'pause' },
    ])
    expect(paused.roundStatus).toBe('paused')
    expect(paused.picked[100]).toBe(1)

    const next = gameReducer(paused, {
      type: 'rollDice',
      satang: 2500,
      display: '25.00',
    })
    expect(next.roundStatus).toBe('playing')
    expect(next.targetInput).toBe('25.00')
    expect(next.picked[100]).toBe(0)
  })

  it('normalizes the target when confirming without blur', () => {
    const state = reduce([
      { type: 'setTargetInput', value: '37.5' },
      { type: 'addPiece', denomSatang: 2000 },
      { type: 'addPiece', denomSatang: 1000 },
      { type: 'addPiece', denomSatang: 500 },
      { type: 'addPiece', denomSatang: 200 },
      { type: 'addPiece', denomSatang: 50 },
      { type: 'confirm' },
    ])
    expect(state.targetInput).toBe('37.50')
    expect(state.roundStatus).toBe('success')
  })

  it('adds one point per correct round and keeps the score across rounds', () => {
    const wrong = reduce([
      { type: 'setTargetInput', value: '20' },
      { type: 'confirm' },
    ])
    expect(wrong.score).toBe(0)

    const scored = reduce(
      [
        { type: 'addPiece', denomSatang: 2000 },
        { type: 'confirm' },
        { type: 'confirm' },
      ],
      wrong,
    )
    expect(scored.score).toBe(1)

    const next = reduce([{ type: 'rollDice', satang: 100, display: '1.00' }], scored)
    expect(next.score).toBe(1)

    const clearedTarget = reduce([{ type: 'setTargetInput', value: '' }], next)
    expect(clearedTarget.score).toBe(1)
  })
})
