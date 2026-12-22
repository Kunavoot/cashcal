import { describe, expect, it } from 'vitest'
import { rollTarget } from './dice'

function sequence(values: number[]) {
  let index = 0
  return () => {
    const value = values[index]
    index += 1
    return value ?? 0
  }
}

describe('rollTarget', () => {
  it('rolls whole baht when the satang chance misses', () => {
    const rolled = rollTarget(sequence([0.042, 0.5]))
    expect(rolled).toEqual({ satang: 4200, display: '42.00' })
  })

  it('rolls .25 .50 or .75 when satang hits', () => {
    expect(rollTarget(sequence([0, 0.05, 0]))).toEqual({
      satang: 25,
      display: '0.25',
    })
    expect(rollTarget(sequence([0.999, 0.05, 0.4]))).toEqual({
      satang: 99950,
      display: '999.50',
    })
    expect(rollTarget(sequence([0.5, 0.05, 0.9]))).toEqual({
      satang: 50075,
      display: '500.75',
    })
  })

  it('stays in range and uses only allowed endings', () => {
    const endings = new Set<number>()
    let satangHits = 0
    for (let i = 0; i < 2000; i += 1) {
      const rolled = rollTarget()
      expect(rolled.satang).toBeGreaterThanOrEqual(0)
      expect(rolled.satang).toBeLessThanOrEqual(99975)
      const remainder = rolled.satang % 100
      expect([0, 25, 50, 75]).toContain(remainder)
      endings.add(remainder)
      if (remainder !== 0) satangHits += 1
    }
    expect(satangHits).toBeGreaterThan(100)
    expect(satangHits).toBeLessThan(350)
  })
})
