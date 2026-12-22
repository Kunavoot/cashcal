import { describe, expect, it } from 'vitest'
import { TARGET_ERROR, parseTarget } from './target'

describe('parseTarget', () => {
  it('treats empty and whitespace as empty', () => {
    expect(parseTarget('')).toEqual({ status: 'empty' })
    expect(parseTarget('   ')).toEqual({ status: 'empty' })
  })

  it('normalizes valid amounts', () => {
    expect(parseTarget('37')).toEqual({
      status: 'valid',
      satang: 3700,
      display: '37.00',
    })
    expect(parseTarget('37.5')).toEqual({
      status: 'valid',
      satang: 3750,
      display: '37.50',
    })
    expect(parseTarget('37.50')).toEqual({
      status: 'valid',
      satang: 3750,
      display: '37.50',
    })
    expect(parseTarget('0')).toEqual({
      status: 'valid',
      satang: 0,
      display: '0.00',
    })
    expect(parseTarget('999.75')).toEqual({
      status: 'valid',
      satang: 99975,
      display: '999.75',
    })
  })

  it('rejects out-of-range, bad endings, commas, and letters', () => {
    for (const input of ['1000', '-1', '37.30', '37,50', 'abc', '37.', '.50', '37.500']) {
      expect(parseTarget(input)).toEqual({ status: 'invalid', error: TARGET_ERROR })
    }
  })
})
