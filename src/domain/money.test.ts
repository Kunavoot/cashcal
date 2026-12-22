import { describe, expect, it } from 'vitest'
import {
  DENOMINATIONS_SATANG,
  bahtToSatang,
  denominationGroup,
  formatDenomination,
  formatSatang,
  satangToBaht,
} from './money'

describe('money', () => {
  it('lists denominations high to low without 1000', () => {
    expect([...DENOMINATIONS_SATANG]).toEqual([
      50000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 25,
    ])
  })

  it('converts baht and satang exactly', () => {
    expect(bahtToSatang(0.25)).toBe(25)
    expect(bahtToSatang(0.5)).toBe(50)
    expect(satangToBaht(75)).toBe(0.75)
    expect(bahtToSatang(0.25) + bahtToSatang(0.5)).toBe(75)
  })

  it('formats satang as 2-decimal baht', () => {
    expect(formatSatang(0)).toBe('0.00')
    expect(formatSatang(3750)).toBe('37.50')
    expect(formatSatang(99975)).toBe('999.75')
  })

  it('formats denomination labels and groups', () => {
    expect(formatDenomination(50000)).toBe('500')
    expect(formatDenomination(50)).toBe('0.50')
    expect(formatDenomination(25)).toBe('0.25')
    expect(denominationGroup(2000)).toBe('note')
    expect(denominationGroup(100)).toBe('coin')
    expect(denominationGroup(25)).toBe('satang')
  })
})
