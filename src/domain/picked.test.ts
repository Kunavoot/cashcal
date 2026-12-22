import { describe, expect, it } from 'vitest'
import {
  addPiece,
  emptyPicked,
  pickedCount,
  pickedTotal,
  removePiece,
} from './picked'

describe('picked', () => {
  it('starts empty', () => {
    const picked = emptyPicked()
    expect(pickedTotal(picked)).toBe(0)
    expect(pickedCount(picked)).toBe(0)
  })

  it('adds and removes one piece at a time', () => {
    let picked = emptyPicked()
    picked = addPiece(picked, 10000)
    picked = addPiece(picked, 10000)
    picked = addPiece(picked, 50)
    expect(picked[10000]).toBe(2)
    expect(pickedTotal(picked)).toBe(20050)
    expect(pickedCount(picked)).toBe(3)

    picked = removePiece(picked, 10000)
    expect(picked[10000]).toBe(1)
    expect(pickedTotal(picked)).toBe(10050)
  })

  it('does not remove below zero', () => {
    const picked = removePiece(emptyPicked(), 25)
    expect(picked[25]).toBe(0)
    expect(pickedTotal(picked)).toBe(0)
  })

  it('keeps 0.25 + 0.50 exact', () => {
    let picked = emptyPicked()
    picked = addPiece(picked, 25)
    picked = addPiece(picked, 50)
    expect(pickedTotal(picked)).toBe(75)
  })
})
